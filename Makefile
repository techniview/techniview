.PHONY: install hooks fmt lint test check verify integration load-test performance-compare build up down clean

LOAD_STUDENTS ?= 100
LOAD_CONCURRENCY ?= $(LOAD_STUDENTS)
LOAD_COMPLETION_TIMEOUT_SECONDS ?= 1200
LOAD_APP_WORKERS ?= 4
GO_JUDGE_PARALLELISM ?= 4
DIRECT_WORKER_PROCESSES ?= 1
LOAD_CASES_PER_SUBMISSION ?= 1
PERF_BASE_PATH ?=
PERF_BASE_COMMIT ?= unknown
PERF_PROPOSED_COMMIT ?= HEAD
PERF_OUTPUT_DIR ?= /tmp/techniview-performance
PERF_STUDENTS ?= 100
PERF_APP_WORKERS ?= 4
PERF_WORKER_PROCESSES ?= 1
PERF_JUDGE_SLOTS ?= 4
PERF_RUNNER_CPU_LIMIT ?= 4
PERF_RUNNER_MEMORY_LIMIT ?= 8g
PERF_API_DB_POOL_SIZE ?= 30
PERF_WORKER_DB_POOL_SIZE ?= 3
PERF_DB_MAX_OVERFLOW ?= 0
PERF_GO_JUDGE_WALL_SECONDS ?= 30
PERF_WORKLOADS ?= short cpu-heavy multi-case
PERF_MEASURED_RUNS ?= 3
GO_JUDGE_IMAGE ?= $(shell cat go-judge/runner-image.ref 2>/dev/null || true)
export GO_JUDGE_IMAGE

install: hooks
	@uv sync --locked
	@cd frontend && npm ci --silent
	@echo "installed the locked uv environment + frontend dependencies"

hooks:
	git config core.hooksPath .githooks
	@echo "core.hooksPath = .githooks (hooks auto-run on git commit)"
	@echo "No pre-commit install needed, .githooks/pre-commit is versioned"

fmt:
	uv run ruff check backend scripts/tests scripts/performance scripts/probe-runner-network.py --fix
	uv run ruff format backend scripts/tests scripts/performance scripts/probe-runner-network.py
	cd frontend && npx prettier --write .

lint:
	uv run ruff check backend scripts/tests scripts/performance scripts/probe-runner-network.py
	uv run ruff format --check backend scripts/tests scripts/performance scripts/probe-runner-network.py
	cd frontend && npx tsc --noEmit
	cd frontend && npx eslint .
	cd frontend && npx prettier --check .

test:
	uv run python -m pytest -q
	cd frontend && npm test

check: lint test

build:
	cd frontend && npm run build

verify: check build integration

integration:
	@set -e; \
	cleanup() { status=$$?; if [ $$status -ne 0 ]; then docker compose --env-file /dev/null -f compose.integration.yml logs --tail=100 backend app_worker || true; fi; docker compose --env-file /dev/null -f compose.integration.yml down --volumes --remove-orphans || true; exit $$status; }; \
	trap cleanup EXIT; \
	if [ "$${LOCAL_GO_JUDGE:-0}" = 1 ]; then \
		expected_image=$$(docker image inspect --format '{{.Id}}' "$$GO_JUDGE_IMAGE"); \
		override_args="-f compose.baked-go-judge.yml"; \
	elif [ -n "$$GO_JUDGE_IMAGE" ] && docker pull "$$GO_JUDGE_IMAGE" >/dev/null 2>&1; then \
		override_args="-f compose.baked-go-judge.yml"; \
		echo "using the baked go-judge image $$GO_JUDGE_IMAGE"; \
	elif [ "$${REQUIRE_BAKED_GO_JUDGE:-0}" = 1 ]; then \
		echo "cannot pull required go-judge image $$GO_JUDGE_IMAGE" >&2; \
		docker pull "$$GO_JUDGE_IMAGE" >&2 || true; \
		exit 1; \
	else \
		override_args=""; \
		echo "building the go-judge image from source"; \
	fi; \
	docker compose --env-file /dev/null -f compose.integration.yml $$override_args build tests; \
	docker compose --env-file /dev/null -f compose.integration.yml $$override_args up -d --build --wait --wait-timeout 180 mysql network-probe backend go-judge app_worker; \
	if [ "$${LOCAL_GO_JUDGE:-0}" = 1 ]; then \
		container=$$(docker compose --env-file /dev/null -f compose.integration.yml ps -q go-judge); \
		test "$$(docker inspect --format '{{.Image}}' "$$container")" = "$$expected_image"; \
	fi; \
	network_targets=$$(docker compose --env-file /dev/null -f compose.integration.yml $$override_args exec -T go-judge /opt/python/bin/python3.14 - < scripts/probe-runner-network.py); \
	docker compose --env-file /dev/null -f compose.integration.yml $$override_args run --rm --no-deps -e SANDBOX_NETWORK_PROBE_TARGETS="$$network_targets" tests python -m pytest -v integration --override-ini=pythonpath=.

load-test:
	@set -e; \
	cleanup() { status=$$?; if [ $$status -ne 0 ]; then docker compose --env-file /dev/null -f compose.integration.yml logs --tail=100 backend app_worker || true; fi; docker compose --env-file /dev/null -f compose.integration.yml down --volumes --remove-orphans || true; exit $$status; }; \
	trap cleanup EXIT; \
	GO_JUDGE_PARALLELISM=$(GO_JUDGE_PARALLELISM) DIRECT_WORKER_PROCESSES=$(DIRECT_WORKER_PROCESSES) docker compose --env-file /dev/null -f compose.integration.yml up -d --build --wait --scale app_worker=$(LOAD_APP_WORKERS) backend go-judge app_worker; \
	docker compose --env-file /dev/null -f compose.integration.yml build tests; \
	docker compose --env-file /dev/null -f compose.integration.yml run --rm --no-deps \
	  -e LOAD_STUDENTS=$(LOAD_STUDENTS) \
	  -e LOAD_CONCURRENCY=$(LOAD_CONCURRENCY) \
	  -e LOAD_CASES_PER_SUBMISSION=$(LOAD_CASES_PER_SUBMISSION) \
	  -e LOAD_APP_WORKERS=$(LOAD_APP_WORKERS) \
	  -e LOAD_GO_JUDGE_SLOTS=$(GO_JUDGE_PARALLELISM) \
	  -e LOAD_COMPLETION_TIMEOUT_SECONDS=$(LOAD_COMPLETION_TIMEOUT_SECONDS) \
	  tests python -m performance.load_test

performance-compare:
	@test -n "$(PERF_BASE_PATH)" || (echo "Set PERF_BASE_PATH to a base checkout" >&2; exit 2)
	PYTHONPATH=backend python3 scripts/performance/compare_load_test.py \
	  --base-path "$(PERF_BASE_PATH)" \
	  --base-commit "$(PERF_BASE_COMMIT)" \
	  --proposed-commit "$(PERF_PROPOSED_COMMIT)" \
	  --output-dir "$(PERF_OUTPUT_DIR)" \
	  --students "$(PERF_STUDENTS)" \
	  --app-workers "$(PERF_APP_WORKERS)" \
	  --worker-processes "$(PERF_WORKER_PROCESSES)" \
	  --judge-slots "$(PERF_JUDGE_SLOTS)" \
	  --runner-cpu-limit "$(PERF_RUNNER_CPU_LIMIT)" \
	  --runner-memory-limit "$(PERF_RUNNER_MEMORY_LIMIT)" \
	  --api-db-pool-size "$(PERF_API_DB_POOL_SIZE)" \
	  --worker-db-pool-size "$(PERF_WORKER_DB_POOL_SIZE)" \
	  --db-max-overflow "$(PERF_DB_MAX_OVERFLOW)" \
	  --go-judge-wall-seconds "$(PERF_GO_JUDGE_WALL_SECONDS)" \
	  --workloads $(PERF_WORKLOADS) \
	  --measured-runs "$(PERF_MEASURED_RUNS)"

up:
	@set -e; \
	if [ -n "$$GO_JUDGE_IMAGE" ] && docker pull "$$GO_JUDGE_IMAGE" >/dev/null 2>&1; then \
		override_args="-f compose.baked-go-judge.yml"; \
		echo "using the baked go-judge image $$GO_JUDGE_IMAGE"; \
	else \
		override_args=""; \
		echo "building the go-judge image from source"; \
	fi; \
	docker compose $$override_args up -d --build

down:
	docker compose down

clean:
	@set -e; \
	find backend scripts -type d -name "__pycache__" -prune -writable -exec rm -rf {} +; \
	find backend scripts -type f -name "*.pyc" -writable -delete; \
	rm -rf __pycache__ .pytest_cache .ruff_cache; \
	rm -f .coverage; \
	echo "cleaned writable generated files"

.DEFAULT_GOAL := install
