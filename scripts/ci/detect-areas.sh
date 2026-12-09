#!/usr/bin/env bash
set -euo pipefail

output=${GITHUB_OUTPUT:?GITHUB_OUTPUT is required}
event=${GITHUB_EVENT_NAME:?GITHUB_EVENT_NAME is required}
ref=${GITHUB_REF:-}
head=${GITHUB_HEAD_SHA:-${GITHUB_SHA:-HEAD}}
base=${GITHUB_BASE_SHA:-}
full=false

if [[ $event == workflow_dispatch || $ref == refs/tags/v* ]]; then
  full=true
elif [[ $event == pull_request ]]; then
  if [[ -z $base ]] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
    echo 'Pull request base commit is unavailable.' >&2
    exit 1
  fi
  changed_output=$(git diff --name-only "$base...$head")
  mapfile -t changed <<< "$changed_output"
elif [[ $event == push ]]; then
  if [[ -z $base || $base == 0000000000000000000000000000000000000000 ]]; then
    full=true
  else
    changed_output=$(git diff --name-only "$base" "$head")
    mapfile -t changed <<< "$changed_output"
  fi
else
  full=true
fi

backend=false
frontend=false
integration=false
workflows=false
deploy=false
backend_image=false
frontend_image=false
monitoring=false
runner_image=false

if [[ $full == true ]]; then
  monitoring=true
  backend=true
  frontend=true
  integration=true
  workflows=true
  deploy=true
  backend_image=true
  frontend_image=true
  runner_image=true
else
  for path in "${changed[@]}"; do
    case $path in
      backend/*|pyproject.toml|uv.lock|scripts/tests/*|scripts/performance/*|scripts/probe-runner-network.py)
        backend=true
        backend_image=true
        integration=true
        if [[ $path == backend/Dockerfile* ]]; then deploy=true; fi
        ;;
      frontend/*)
        frontend=true
        frontend_image=true
        if [[ $path == frontend/Dockerfile* ]]; then deploy=true; fi
        ;;
      ops/monitoring/*|scripts/ci/check-monitoring.sh)
        monitoring=true
        workflows=true
        ;;
      go-judge/*)
        runner_image=true
        integration=true
        ;;
      compose.integration.yml|compose.baked-go-judge.yml|Makefile)
        integration=true
        ;;
      .github/workflows/ci.yml)
        monitoring=true
        backend=true
        frontend=true
        integration=true
        workflows=true
        deploy=true
        backend_image=true
        frontend_image=true
        runner_image=true
        ;;
      .github/workflows/*|.githooks/pre-commit|scripts/verify-direct-runner.sh|scripts/ci/lint-workflows.sh)
        workflows=true
        ;;
      scripts/ci/*)
        workflows=true
        integration=true
        backend_image=true
        frontend_image=true
        runner_image=true
        ;;
      scripts/backup-mysql.sh|scripts/restore-mysql.sh)
        deploy=true
        workflows=true
        integration=true
        ;;
      scripts/gpu-deploy|scripts/prepare-docker-volumes.sh)
        backend=true
        integration=true
        deploy=true
        workflows=true
        ;;
      docker-compose.yml|compose.*.yml|deploy/*|.env.example|.env.production.example)
        deploy=true
        ;;
    esac
  done
fi

{
  printf 'monitoring=%s\n' "$monitoring"
  printf 'full=%s\n' "$full"
  printf 'backend=%s\n' "$backend"
  printf 'frontend=%s\n' "$frontend"
  printf 'integration=%s\n' "$integration"
  printf 'workflows=%s\n' "$workflows"
  printf 'deploy=%s\n' "$deploy"
  printf 'backend_image=%s\n' "$backend_image"
  printf 'frontend_image=%s\n' "$frontend_image"
  printf 'runner_image=%s\n' "$runner_image"
} >> "$output"
