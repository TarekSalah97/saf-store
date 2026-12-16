#!/usr/bin/env bash
# Nightly Postgres backup. Cron on the server:
#   0 3 * * * /home/ubuntu/saf-store/deploy/backup.sh >> /home/ubuntu/backup.log 2>&1
# Keeps 14 days locally and, when BACKUP_S3_* is set in deploy/.env, copies each
# backup to a PRIVATE Cloudflare R2 bucket so it survives losing the server.
set -euo pipefail
cd "$(dirname "$0")"

# Reads one value from deploy/.env without executing the file
setting() { sed -n "s/^$1=//p" .env | tail -1 | sed -e 's/^"\(.*\)"$/\1/'; }

mkdir -p ../../backups
DIR="$(cd ../../backups && pwd)"
chmod 700 "$DIR"
FILE="saf-$(date +%F).sql.gz"
# Write to a temporary name first, so a failed dump never looks like a good backup
docker compose exec -T db pg_dumpall -U saf | gzip > "$DIR/$FILE.part"
mv "$DIR/$FILE.part" "$DIR/$FILE"
find "$DIR" -name 'saf-*.sql.gz' -mtime +14 -delete
echo "$(date -Is) saved $FILE"

BUCKET="$(setting BACKUP_S3_BUCKET)"
if [ -z "$BUCKET" ]; then
  echo "BACKUP_S3_BUCKET not set: backup is on this server only"
  exit 0
fi
# The photo bucket is public (media.safknit.com); backups hold customer details
if [ "$BUCKET" = "$(setting S3_BUCKET)" ]; then
  echo "ERROR: BACKUP_S3_BUCKET must not be the public photo bucket. Not uploaded."
  exit 1
fi
export AWS_ACCESS_KEY_ID="$(setting BACKUP_S3_ACCESS_KEY_ID)"
export AWS_SECRET_ACCESS_KEY="$(setting BACKUP_S3_SECRET_ACCESS_KEY)"
docker run --rm -v "$DIR:/backups:ro" \
  -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_DEFAULT_REGION=auto \
  amazon/aws-cli s3 cp "/backups/$FILE" "s3://$BUCKET/$FILE" \
  --endpoint-url "$(setting S3_ENDPOINT)" --only-show-errors
echo "$(date -Is) copied $FILE to R2 bucket $BUCKET"
