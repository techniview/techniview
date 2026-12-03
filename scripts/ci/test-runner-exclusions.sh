#!/usr/bin/env bash
set -euo pipefail
for executable in ruby isolate; do
  image="techniview-runner-test:$executable"
  docker build --build-arg "BASE=$1" --build-arg "STUB=$executable" -t "$image" - <<'DOCKER'
ARG BASE
FROM ${BASE}
ARG STUB
RUN ln -s /bin/true "/usr/local/bin/$STUB"
DOCKER
  if output=$(scripts/ci/check-go-judge-image.sh "$image" 2>&1); then
    echo "Image containing $executable passed verification" >&2
    exit 1
  fi
  [[ $output == *"Unexpected executable: $executable"* ]]
done
