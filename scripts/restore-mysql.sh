#!/usr/bin/env bash
set -euo pipefail

: "${TECHNIVIEW_APP_ENV_FILE:?Set TECHNIVIEW_APP_ENV_FILE}"
if [[ $# != 1 || ! -s $1 || ! -r $1 ]]; then
  echo 'Usage: restore-mysql.sh <nonempty readable SQL dump>' >&2
  exit 2
fi
exec 3<"$1"
cd "$(dirname -- "$0")/.."
compose=(docker compose --env-file "$TECHNIVIEW_APP_ENV_FILE" -f "${TECHNIVIEW_COMPOSE_FILE:-compose.production.yml}")
writers=(backend app_worker complexity_worker)
"${compose[@]}" stop "${writers[@]}"
# A successful stop must leave only stopped containers across all replicas.
writer_states=$("${compose[@]}" ps --all --format '{{.State}}' "${writers[@]}")
while IFS= read -r state; do
  case $state in
    exited|created|'') ;;
    *) echo "Database writer is still in state $state; restore halted." >&2; exit 1 ;;
  esac
done <<< "$writer_states"

# shellcheck disable=SC2016
"${compose[@]}" exec -T mysql sh -c '
  set -eu
  MYSQL_PWD=$(cat "${MYSQL_PASSWORD_FILE:?}"); export MYSQL_PWD
  exec mysql -u "$MYSQL_USER" "$MYSQL_DATABASE"
' <&3
"${compose[@]}" start "${writers[@]}"
