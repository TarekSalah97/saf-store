#!/usr/bin/env bash
# Pull latest main, rebuild, migrate, restart. Run on the server from the repo root.
set -euo pipefail
cd "$(dirname "$0")/.."

git fetch --quiet origin main
git reset --hard origin/main

cd deploy
test -f .env || { echo "deploy/.env missing — copy deploy/.env.example"; exit 1; }

docker compose build web migrate
docker compose up -d db
docker compose --profile tools run --rm migrate
docker compose up -d --remove-orphans web caddy
docker image prune -f >/dev/null
echo "Deployed $(git rev-parse --short HEAD)"
