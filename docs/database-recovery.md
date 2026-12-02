# Application database backup and restore

The application VM's MySQL database holds accounts, rosters, assignments,
submissions, worker claims, and derived progress. Treat backups as student
records. Encrypt them and store them outside the application VM. Keep
`EMAIL_SIGNING_KEY` and any research export secret in a separate protected
backup. Restoring without the original keys invalidates pending email links and
changes research pseudonyms.

## Create a backup

Run this on the application VM. `--single-transaction` creates a consistent dump
for the InnoDB tables without stopping application writes. Use a unique,
permission-restricted output directory, then encrypt and copy the dump to the
campus backup destination.

```sh
umask 077
backup_file="techniview-$(date -u +%Y%m%dT%H%M%SZ).sql"
docker compose --env-file .env.production -f compose.production.yml \
  exec -T mysql sh -c \
  'set -eu
  MYSQL_PWD=$(cat "${MYSQL_PASSWORD_FILE:?}"); export MYSQL_PWD
  exec mysqldump --single-transaction --no-tablespaces --set-gtid-purged=OFF \
  --routines --triggers -u "$MYSQL_USER" "$MYSQL_DATABASE"' \
  > "$backup_file.partial" && mv "$backup_file.partial" "$backup_file"
```

A failed dump stays marked `.partial`; do not transfer or restore it. Remove it
after investigating the failure.

If the campus uses its own backup pipeline instead of the included timer, run
this dump hourly, encrypt it before transfer, retain the agreed history, and
alert if the latest successful copy is more than 90 minutes old. Never place an
unencrypted dump in a shared or web accessible path.

## Enable the included systemd timers

The repository includes an hourly backup timer and a daily prune timer. Install
them on the application VM after restic and the Docker Compose deployment are
available. Create `/etc/techniview/backup.env` as root with mode `0600`, then
edit it with the deployment's actual paths and restic credentials:

```sh
sudo install -d -m 0750 /etc/techniview
sudo install -m 0644 deploy/systemd/techniview-backup.service /etc/systemd/system/
sudo install -m 0644 deploy/systemd/techniview-backup.timer /etc/systemd/system/
sudo install -m 0644 deploy/systemd/techniview-backup-prune.service /etc/systemd/system/
sudo install -m 0644 deploy/systemd/techniview-backup-prune.timer /etc/systemd/system/
sudo touch /etc/techniview/backup.env
sudo chmod 0600 /etc/techniview/backup.env
sudoedit /etc/techniview/backup.env
```

The backup service runs `/opt/techniview/current/scripts/backup-mysql.sh`.
Make that path resolve to the active checkout, or change `ExecStart` in the
installed service unit to the actual path before enabling the timer. Install
restic where the systemd service can find it in its default executable path.

Set these keys in `backup.env`:

```ini
TECHNIVIEW_APP_ENV_FILE=/etc/techniview/app.env
RESTIC_REPOSITORY=sftp:backup-host:/srv/restic/techniview
RESTIC_PASSWORD_FILE=/etc/techniview/restic-password
```

Set `TECHNIVIEW_APP_ENV_FILE` to the protected Compose env file. Provide either
`RESTIC_PASSWORD` or `RESTIC_PASSWORD_FILE`, and add any credentials required
by the chosen restic backend, such as its SFTP key or cloud access credentials.
Keep the repository off the application VM and encrypted. Initialize the
repository once after its credentials and backend connection work:

```sh
sudo bash -c 'set -a; . /etc/techniview/backup.env; set +a; restic init'
```

Then reload and enable the timers:

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now techniview-backup.timer techniview-backup-prune.timer
```

Do not start the service until `backup.env`, the application env file, the
restic password file, and the remote repository are configured. Then run one
backup manually and confirm it succeeds before relying on the hourly timer:

```sh
sudo systemctl start techniview-backup.service
sudo systemctl status techniview-backup.service
sudo systemctl list-timers 'techniview-backup*'
```

The manual service run should exit successfully before relying on the timer.
Confirm a recent restic snapshot and that it contains `techniview.sql`:

```sh
sudo bash -c 'set -a; . /etc/techniview/backup.env; set +a; restic snapshots --latest 1'
sudo bash -c 'set -a; . /etc/techniview/backup.env; set +a; restic ls latest'
sudo journalctl -u techniview-backup.service --since today
```

Run a restore drill against a disposable database before enrolling participants.
Check the timer and latest successful snapshot at least daily. The timer does
not monitor an off-host copy or alert when a backup is stale; configure the
campus monitoring system to alert if the latest snapshot is more than 90 minutes
old.

For backups stored with the included restic timer, list the snapshot contents and
write the chosen SQL dump to a permission-restricted file before restoring:

```sh
sudo bash -c 'set -a; . /etc/techniview/backup.env; set +a; restic ls latest'
umask 077
sudo bash -c 'set -a; . /etc/techniview/backup.env; set +a; restic dump latest /techniview.sql' \
  > techniview-backup.sql
```

Replace the filename with one shown by `restic ls`. Keep the extracted dump
protected and remove it after recovery.

## Restore a backup

Restore to a new or stopped deployment with the same application secrets. Take a
separate backup of the target database first. The restore replaces its contents.

```sh
docker compose --env-file .env.production -f compose.production.yml \
  stop backend app_worker
docker compose --env-file .env.production -f compose.production.yml \
  exec -T mysql sh -c \
  'set -eu
  MYSQL_PWD=$(cat "${MYSQL_PASSWORD_FILE:?}"); export MYSQL_PWD
  exec mysql -u "$MYSQL_USER" "$MYSQL_DATABASE"' \
  < techniview-backup.sql
docker compose --env-file .env.production -f compose.production.yml \
  start backend app_worker
```

Check `/api/health` after restart and inspect worker logs for submissions that
were in flight during the restore. go-judge does not retain execution results.
The app worker marks an interrupted case with an unknown execution outcome as
an infrastructure error, so the student can submit again without using an
attempt.
