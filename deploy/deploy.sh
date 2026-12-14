#!/usr/bin/env bash
# Build and (re)start the stack from the current checkout.
# Normally run by auto-deploy.sh; safe to run by hand on the server.
set -euo pipefail
cd "$(dirname "$0")"
test -f .env || { echo "deploy/.env missing — copy deploy/.env.example"; exit 1; }

docker compose build web migrate backend
docker compose up -d db redis
docker compose --profile tools run --rm migrate
# backend runs its own migrations on start
docker compose up -d --remove-orphans web backend caddy
docker image prune -f >/dev/null
echo "Deployed $(git rev-parse --short HEAD)"
