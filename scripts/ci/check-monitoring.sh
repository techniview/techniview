#!/usr/bin/env bash
set -euo pipefail
root=$PWD/ops/monitoring
config=$(docker compose --env-file .env.production.example -f compose.production.yml config --format json)
prometheus_image=$(jq -er '.services.prometheus.image' <<< "$config")
docker run --rm --entrypoint promtool -v "$root/prometheus.yml:/etc/prometheus/prometheus.yml:ro" \
  "$prometheus_image" check config /etc/prometheus/prometheus.yml
if printf 'invalid_config_key: true\n' | docker run --rm -i --entrypoint promtool "$prometheus_image" check config /dev/stdin; then
  echo "Prometheus accepted an invalid configuration" >&2
  exit 1
fi
for dashboard in "$root"/grafana/dashboards/*.json; do jq -e . "$dashboard" >/dev/null; done
container=$(docker run -d --rm -p 127.0.0.1::3000 \
  -v "$root/grafana/provisioning:/etc/grafana/provisioning:ro" \
  -v "$root/grafana/dashboards:/var/lib/grafana/dashboards:ro" \
  "$(jq -er '.services.grafana.image' <<< "$config")")
trap 'docker stop "$container" >/dev/null' EXIT
address=$(docker port "$container" 3000/tcp)
for endpoint in datasources/uid/prometheus dashboards/uid/techniview-operations; do
  curl -fsS --retry 20 --retry-all-errors --retry-delay 1 -u admin:admin "http://$address/api/$endpoint" >/dev/null
done
