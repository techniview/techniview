#!/usr/bin/env bash
set -euo pipefail
classifier=$PWD/scripts/ci/detect-areas.sh
repo=$(mktemp -d)
trap 'rm -rf "$repo"' EXIT
cd "$repo"
git init -q
git config user.name CI
git config user.email ci@example.invalid
git commit -qm base --allow-empty
mkdir -p ops/monitoring
touch ops/monitoring/prometheus.yml
git add ops
git commit -qm monitoring
GITHUB_OUTPUT="$repo/result" GITHUB_EVENT_NAME=pull_request GITHUB_BASE_SHA=HEAD~1 GITHUB_HEAD_SHA=HEAD "$classifier"
grep -qx monitoring=true result
