"""Exercise the deployment CLI with a disposable home and a local account DB."""

import os
import shutil
import subprocess
import sys
from pathlib import Path

from app.models import Base, User
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

ROOT = Path(__file__).resolve().parents[2]


def executable(path, content):
    path.write_text(content)
    path.chmod(0o755)


def test_init_only_seeds_accounts_on_explicit_request(tmp_path):
    scripts = tmp_path / "scripts"
    scripts.mkdir()
    shutil.copy2(ROOT / "scripts/gpu-deploy", scripts)
    executable(scripts / "prepare-docker-volumes.sh", "#!/bin/sh\nexit 0\n")
    runner = tmp_path / "go-judge"
    runner.mkdir()
    shutil.copy2(ROOT / "go-judge/runner-image.ref", runner)
    executable(scripts / "curl", "#!/bin/sh\nexit 0\n")
    executable(
        scripts / "docker",
        """#!/bin/sh
set -eu
test "$1" = compose
shift 5
case "$1" in
  config)
    if [ "$2" = --format ]; then
      echo '{"services":{"app_worker":{"deploy":{"replicas":1}},
          "complexity_worker":{"deploy":{"replicas":1}}}}'
    fi ;;
  port) echo '127.0.0.1:8080' ;;
  ps) echo test-replica ;;
  up) ;;
  exec)
    shift 2
    case "$1" in
      backend) shift; exec "$@" ;;
      complexity_worker) test "$2" = printenv ;;
      *) exit 1 ;;
    esac ;;
  *) exit 1 ;;
esac
""",
    )
    env_file = tmp_path / ".env.production"
    env_file.write_text("PUBLIC_HOST=test.invalid\nEMAIL_DELIVERY_MODE=capture\n")
    database = f"sqlite:///{tmp_path / 'test.sqlite3'}"
    engine = create_engine(database)
    Base.metadata.create_all(engine)
    env = {
        **os.environ,
        "HOME": str(tmp_path),
        "PATH": os.pathsep.join(
            [str(scripts), str(Path(sys.executable).parent), os.environ["PATH"]]
        ),
        "PYTHONPATH": str(ROOT / "backend"),
        "TECHNIVIEW_ENV_FILE": str(env_file),
        "DATABASE_URL": database,
    }
    with Session(engine) as session:
        for command in ("init", "init", "seed-demo"):
            subprocess.run([scripts / "gpu-deploy", command], check=True, env=env)
            emails = set(session.scalars(select(User.email)))
            if command == "init":
                assert emails == set()
            else:
                assert emails == {
                    "student@techniview.local",
                    "teacher@techniview.local",
                }
