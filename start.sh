#!/usr/bin/env bash
# Skill Bridge — one-command launcher (macOS / Linux)
#
#   ./start.sh          install what's missing, migrate the database, start backend + frontend
#   ./start.sh --check  only verify settings and the database connection, then exit
#
# Backend  -> http://localhost:8000   (API docs at http://localhost:8000/docs)
# Frontend -> http://localhost:5173
# Press Ctrl+C to stop both.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BE="$ROOT/BE"
FE="$ROOT/FE"
LOGS="$ROOT/logs"
BE_PORT=8000
FE_PORT=5173

bold()  { printf "\033[1m%s\033[0m\n" "$*"; }
ok()    { printf "  \033[32m✔\033[0m %s\n" "$*"; }
warn()  { printf "  \033[33m!\033[0m %s\n" "$*"; }
fail()  { printf "  \033[31m✘ %s\033[0m\n" "$*"; exit 1; }

# ---------------------------------------------------------------- 1. tools
bold "1/6  Checking tools"
PY=""
for candidate in python3.13 python3.12 python3.11 python3.10; do
  if command -v "$candidate" >/dev/null 2>&1; then PY="$(command -v "$candidate")"; break; fi
done
[ -n "$PY" ] || fail "Python 3.10–3.13 not found. Install it with:  brew install python@3.13"
ok "Python: $("$PY" --version)"
command -v node >/dev/null 2>&1 || fail "Node.js not found. Install it with:  brew install node"
command -v npm  >/dev/null 2>&1 || fail "npm not found. Install it with:  brew install node"
ok "Node: $(node --version)"

# ---------------------------------------------------------------- 2. settings
bold "2/6  Checking settings"
if [ ! -f "$BE/.env" ]; then
  cp "$BE/.env.example" "$BE/.env"
  fail "Created BE/.env from the template. Open it, fill in DATABASE_URL and GEMINI_API_KEY, then run ./start.sh again."
fi
env_value() { grep -E "^$1=" "$BE/.env" | tail -1 | cut -d= -f2- | tr -d '"' | tr -d "'" || true; }

DB_URL="$(env_value DATABASE_URL)"
if [ -z "$DB_URL" ] || [[ "$DB_URL" == *YOUR_* ]]; then
  fail "DATABASE_URL in BE/.env is not set. See README → 'Step 2: Supabase database'."
fi
ok "DATABASE_URL is set"

API_KEY="$(env_value GEMINI_API_KEY)"
if [ -z "$API_KEY" ] || [[ "$API_KEY" == *REPLACE_ME* ]]; then
  warn "GEMINI_API_KEY is not set: the app runs, but AI features use simple built-in fallbacks."
else
  ok "GEMINI_API_KEY is set"
fi

if [ ! -f "$FE/.env" ]; then
  cp "$FE/.env.example" "$FE/.env"
  ok "Created FE/.env (frontend talks to http://localhost:$BE_PORT)"
else
  ok "FE/.env exists"
fi

# ---------------------------------------------------------------- 3. backend deps
bold "3/6  Backend dependencies"
if [ ! -x "$BE/venv/bin/python" ]; then
  "$PY" -m venv "$BE/venv"
  ok "Created virtual environment BE/venv"
fi
REQ_HASH="$(shasum "$BE/requirements.txt" | cut -d' ' -f1)"
if [ "$(cat "$BE/venv/.req_hash" 2>/dev/null || true)" != "$REQ_HASH" ]; then
  "$BE/venv/bin/pip" install -q --upgrade pip
  "$BE/venv/bin/pip" install -q -r "$BE/requirements.txt"
  (cd "$BE" && ./venv/bin/python download_nltk.py)
  echo "$REQ_HASH" > "$BE/venv/.req_hash"
  ok "Installed Python packages"
else
  ok "Python packages already installed"
fi

# ---------------------------------------------------------------- 4. database
bold "4/6  Database"
cd "$BE"
if ./venv/bin/python -c "from database import engine; engine.connect().close()" 2>"$ROOT/.dbcheck.log"; then
  ok "Connected to the database in BE/.env"
else
  grep -oE "(FATAL|could not translate|timeout).*" "$ROOT/.dbcheck.log" | head -1 | sed 's/^/    /' || true
  warn "Could not connect using DATABASE_URL in BE/.env."
  warn "USING A LOCAL DATABASE FILE INSTEAD (BE/skillbridge.db). Data is NOT saved to Supabase."
  export DATABASE_URL="sqlite:///$BE/skillbridge.db"
fi
rm -f "$ROOT/.dbcheck.log"
if ! ./venv/bin/alembic upgrade head >"$ROOT/.migrate.log" 2>&1; then
  tail -15 "$ROOT/.migrate.log"; fail "Database migration failed (full output: .migrate.log)"
fi
grep -E "Running upgrade" "$ROOT/.migrate.log" | sed 's/^.*Running/    Running/' || true
rm -f "$ROOT/.migrate.log"
ok "Tables are up to date"
./venv/bin/python seed_demo.py | sed 's/^/    /'

if [ "${1:-}" = "--check" ]; then
  bold "All checks passed."; exit 0
fi

# ---------------------------------------------------------------- 5. frontend deps
bold "5/6  Frontend dependencies"
cd "$FE"
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm install --no-audit --no-fund --loglevel=error
  ok "Installed npm packages"
else
  ok "npm packages already installed"
fi

# ---------------------------------------------------------------- 6. run
bold "6/6  Starting servers"
for port in $BE_PORT $FE_PORT; do
  if lsof -ti tcp:"$port" >/dev/null 2>&1; then
    fail "Port $port is already in use (another copy running?). Stop it first:  lsof -ti tcp:$port | xargs kill"
  fi
done
mkdir -p "$LOGS"

cd "$BE"
PYTHONUNBUFFERED=1 ./venv/bin/uvicorn main:app --host 0.0.0.0 --port "$BE_PORT" --reload >"$LOGS/backend.log" 2>&1 &
BE_PID=$!
cd "$FE"
npx vite --port "$FE_PORT" --strictPort >"$LOGS/frontend.log" 2>&1 &
FE_PID=$!

cleanup() {
  echo; bold "Stopping…"
  kill "$BE_PID" "$FE_PID" 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup EXIT INT TERM

for _ in $(seq 1 60); do
  curl -sf "http://localhost:$BE_PORT/ping" >/dev/null 2>&1 && break
  kill -0 "$BE_PID" 2>/dev/null || { tail -20 "$LOGS/backend.log"; fail "Backend crashed (see logs/backend.log)"; }
  sleep 1
done
ok "Backend   http://localhost:$BE_PORT   (API docs: http://localhost:$BE_PORT/docs)"
for _ in $(seq 1 60); do
  curl -sf "http://localhost:$FE_PORT" >/dev/null 2>&1 && break
  kill -0 "$FE_PID" 2>/dev/null || { tail -20 "$LOGS/frontend.log"; fail "Frontend crashed (see logs/frontend.log)"; }
  sleep 1
done
ok "Frontend  http://localhost:$FE_PORT"
echo
bold "Skill Bridge is running. Logs: logs/backend.log, logs/frontend.log. Press Ctrl+C to stop."
command -v open >/dev/null 2>&1 && open "http://localhost:$FE_PORT" || true

wait
