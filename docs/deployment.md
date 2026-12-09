# GPU deployment

The supported pilot setup runs the frontend, API, workers, MySQL, monitoring,
and go-judge on the GPU host. It needs Docker Compose access, `openssl`, `curl`,
and `python3`; it does not need sudo. Docker itself must be able to run
privileged containers with cgroup v2 for go-judge.

## First setup

From the repository checkout on the GPU host:

```sh
./scripts/gpu-deploy init
```

On its first run, this creates `.env.production` with mode `0600` and generates
a Grafana password. Set `PUBLIC_HOST` to the GPU's public hostname, then run
`init` again. The default email mode is `capture`, so Resend is not required
for pilot testing. It creates missing secrets under
`$HOME/.local/share/techniview/secrets`, prepares Docker-managed copies for the
NFS-backed home directory, builds the app images from this checkout, starts the
services and waits for health checks. Provision the first instructor
interactively, substituting their name and email.

```sh
docker compose --env-file .env.production -f compose.production.yml exec backend \
  python -m scripts.provision_instructor "Instructor Name" instructor@example.edu
```

On an isolated demonstration installation, run `./scripts/gpu-deploy seed-demo`
to create these fixed sign-ins:

- Teacher: `teacher@techniview.local` / `teacher-demo`
- Student: `student@techniview.local` / `student-demo`

Before admitting pilot users to a previously seeded deployment, retire the demo
accounts and revoke their active sessions. Run this transaction in the application
database. Disabling the accounts preserves their course and submission history.

```sql
START TRANSACTION;
UPDATE users SET disabled_at = UTC_TIMESTAMP()
WHERE email IN ('teacher@techniview.local', 'student@techniview.local');
UPDATE user_sessions JOIN users ON users.id = user_sessions.user_id
SET user_sessions.revoked_at = UTC_TIMESTAMP()
WHERE users.email IN ('teacher@techniview.local', 'student@techniview.local')
  AND user_sessions.revoked_at IS NULL;
COMMIT;
```

## Everyday commands

```sh
./scripts/gpu-deploy doctor
./scripts/gpu-deploy deploy
./scripts/gpu-deploy warm-ollama
./scripts/gpu-deploy status
./scripts/gpu-deploy logs backend app_worker go-judge
./scripts/gpu-deploy mail
./scripts/gpu-deploy down
```

`doctor` checks Docker access, Compose configuration, the local app route, and
the configured Ollama endpoint. It does not start containers, seed accounts, or
load a model. `deploy` rebuilds the backend and frontend from the current
checkout. `down` stops containers but preserves named volumes. Do not use
`docker compose down --volumes` unless you intend to erase persistent data. To
use a different env file, set `TECHNIVIEW_ENV_FILE=/path/to/file` before
invoking the script.

The script copies source secrets and monitoring configuration into Docker
volumes because the system Docker daemon cannot bind-mount the GPU host's NFS
home. These volumes survive container recreation. The preparation script refuses
to overwrite a changed secret already copied into a Docker volume; secret
rotation needs an explicit volume update procedure. Keep the source files in
your private home directory and do not print their contents into shared logs.

## Public URL

The app listens on `127.0.0.1:8080` by default. The GPU host's HTTPS proxy must
route both `/techniview` and `/techniview/*` to `http://127.0.0.1:8080` while
preserving the path prefix. `doctor` checks the local app route; it cannot add
the campus proxy route or make an unreachable public port available. If port
8080 is occupied, change `FRONTEND_PORT` in `.env.production` and have the
proxy operator target that port.

For an HTTP SSH tunnel before the HTTPS proxy is available, start the app with
`COOKIE_SECURE=false ./scripts/gpu-deploy deploy`. Some browsers otherwise
drop the production `Secure` session cookie and redirect back to login. Keep
the tunnel bound to localhost. Once the public HTTPS route is ready, run
`./scripts/gpu-deploy deploy` without the override to restore secure cookies.

Grafana is available on `127.0.0.1:3000`; use an SSH tunnel to view it. MySQL,
Prometheus, and go-judge have no published host ports. The runner is privileged
and shares a host with application data in this pilot layout. Restrict Docker
access to trusted operators and keep the deployment behind the campus VPN.

## Configuration

The checked-in `.env.production.example` contains the supported settings and
chosen starting capacity: 16 go-judge execution slots, a 24-CPU runner quota,
four app-worker replicas with four processes each, and two API workers. The
runner quota is a ceiling, not a reservation. Change `PUBLIC_HOST` before
initial setup. Change `FRONTEND_PORT` only if needed. The script generates
database passwords and an email signing key; do not copy them into the env file.

Email capture writes messages to a persistent Docker volume. `./scripts/gpu-deploy
mail` prints captured messages, including sign-in and recovery links. Treat that
output as sensitive. To enable Resend later, create the `resend_api_key` secret
file, configure the sender and email mode, then follow the documented secret
volume rotation procedure before restarting workers.

When upgrading to the first release that checks the complexity claim generation,
stop every old `complexity_worker` container before starting the new workers.
An old worker can still write a model result after another worker has claimed
the same submission. The new workers reclaim interrupted jobs when their leases
expire. This upgrade uses the existing `attempt_count` column.

The optional complexity worker stays idle unless `BIG_O_OLLAMA_URL` points to
an Ollama service reachable from the stack. Configure its model and timeout in
`.env.production` if needed. The default model is `qwen3.8:27b`. Pulling the
model alone does not enable analysis. For host Ollama, set
`BIG_O_OLLAMA_URL=http://host.docker.internal:11435`. The GPU host's Ollama
server listens on `127.0.0.1:11434`; the `techniview-ollama-proxy` container
forwards only Docker bridge traffic from `172.17.0.1:11435` to it. Both the API
and complexity worker have a `host.docker.internal` mapping. `deploy` checks
that this URL responds and that the configured model appears in `/api/tags`.
Then run `warm-ollama` before testing to load the model and keep it resident for
ten minutes:

```sh
./scripts/gpu-deploy warm-ollama
```

The example sets a 300-second analysis timeout because this model previously
timed out at 90 seconds while cold. A new graded submission queues a new
estimate; older submissions do not get requeued just by warming the model.

## Troubleshooting

- `init` or `deploy` reports secret mismatch: the source file differs from the
  Docker-managed copy. Do not delete the volume blindly; confirm the existing
  database's credentials, then update the secret volume deliberately.
- Services fail health checks: inspect `./scripts/gpu-deploy logs` and
  `./scripts/gpu-deploy status`. The host must support cgroup v2 and the
  privileged runner configuration.
- The local URL works but the public URL does not: ask the GPU host operator to
  configure the HTTPS route and preserve `/techniview`.
- Login or nested page refresh fails: verify the path prefix is preserved by
  the proxy and `PUBLIC_HOST` matches the public hostname.

The repository includes hourly backup and daily prune systemd timers, but they
must be configured and enabled on the host. Before enrolling participants, set
up an encrypted off-host restic repository, run a backup, and verify a restore.
See [database recovery](database-recovery.md) for timer setup and recovery steps.
