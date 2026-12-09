#!/usr/bin/env bash
set -euo pipefail

if command -v actionlint >/dev/null 2>&1; then
  actionlint
elif command -v docker >/dev/null 2>&1; then
  docker run --rm --network none -v "$PWD:/repo" -w /repo rhysd/actionlint:1.7.7
else
  echo "actionlint or Docker is required to lint GitHub workflows." >&2
  exit 1
fi

if command -v shellcheck >/dev/null 2>&1; then
  shellcheck -S warning .githooks/pre-commit scripts/ci/*.sh \
    scripts/backup-mysql.sh scripts/restore-mysql.sh scripts/gpu-deploy scripts/prepare-docker-volumes.sh \
    scripts/verify-direct-runner.sh
else
  echo "shellcheck is required to lint shell scripts." >&2
  exit 1
fi
