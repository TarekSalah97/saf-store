#!/usr/bin/env bash
# Nightly Postgres backup. Cron on the server:
#   0 3 * * * /home/ubuntu/saf-store/deploy/backup.sh >> /home/ubuntu/backup.log 2>&1
# Keeps 14 days locally. (Later: also copy to Cloudflare R2, free 10 GB.)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../../backups
docker compose exec -T db pg_dump -U saf -d saf | gzip > "../../backups/saf-$(date +%F).sql.gz"
find ../../backups -name 'saf-*.sql.gz' -mtime +14 -delete
