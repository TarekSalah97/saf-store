#!/usr/bin/env bash
# Runs every 2 minutes from cron on the server.
# CI moves the `production` branch to each commit on main that passed all checks;
# this script notices the new commit and deploys it. No inbound access or GitHub secrets needed.
set -euo pipefail
cd "$(dirname "$0")/.."

exec 9>/tmp/saf-deploy.lock
flock -n 9 || exit 0

git fetch --quiet origin production 2>/dev/null || exit 0
NEW="$(git rev-parse origin/production)"
OLD="$(cat "$HOME/.saf-deployed" 2>/dev/null || true)"
[ "$NEW" = "$OLD" ] && exit 0

echo "$(date -Is) deploying ${NEW:0:7}"
git reset --quiet --hard "$NEW"
./deploy/deploy.sh
echo "$NEW" > "$HOME/.saf-deployed"
echo "$(date -Is) done"
