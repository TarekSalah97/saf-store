#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 server (Oracle Cloud Always Free, Arm).
#
# Before running: the server's GitHub key (~/.ssh/github_repo) must be added to the
# repo as a read-only deploy key, and the repo cloned to ~/saf-store. Then:
#   ADMIN_EMAIL=you@example.com bash ~/saf-store/deploy/server-setup.sh
set -euo pipefail

APP_DIR="$HOME/saf-store"
cd "$APP_DIR"

echo "==> Installing Docker"
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sudo sh
fi
sudo usermod -aG docker "$USER"

echo "==> Opening ports 80 and 443 (Oracle's Ubuntu images block them by default)"
for port in 443 80; do
  sudo iptables -C INPUT -p tcp --dport "$port" -m state --state NEW -j ACCEPT 2>/dev/null ||
    sudo iptables -I INPUT 6 -p tcp --dport "$port" -m state --state NEW -j ACCEPT
done
sudo netfilter-persistent save >/dev/null

echo "==> Adding 4 GB swap (safety net during builds)"
if ! swapon --show | grep -q /swapfile; then
  sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile >/dev/null && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

IP="$(curl -fsS https://api.ipify.org || hostname -I | awk '{print $1}')"
if [ ! -f deploy/.env ]; then
  echo "==> Generating deploy/.env with fresh secrets"
  cat > deploy/.env <<EOF
DOMAIN=:80
SITE_URL=http://$IP
POSTGRES_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$(openssl rand -hex 32)
COOKIE_SECRET=$(openssl rand -hex 32)
MEDUSA_PUBLISHABLE_KEY=
EOF
  chmod 600 deploy/.env
fi

# Hold the deploy lock so the cron job can't start a parallel deploy during setup
exec 9>/tmp/saf-deploy.lock
flock 9

echo "==> Scheduling auto-deploy (every 2 min) and nightly backups"
chmod +x deploy/*.sh
{ { crontab -l 2>/dev/null || true; } | { grep -v -e auto-deploy.sh -e backup.sh || true; }
  echo "*/2 * * * * $APP_DIR/deploy/auto-deploy.sh >> $HOME/deploy.log 2>&1"
  echo "0 3 * * * $APP_DIR/deploy/backup.sh >> $HOME/backup.log 2>&1"; } | crontab -

echo "==> First deploy (10–15 minutes on first build)"
sg docker -c "$APP_DIR/deploy/deploy.sh"
git rev-parse HEAD > "$HOME/.saf-deployed"
flock -u 9

echo "==> Waiting for the store backend (first start runs database migrations; can take several minutes)"
READY=""
for _ in $(seq 1 240); do
  if curl -fsS http://localhost/health >/dev/null 2>&1; then READY=1; break; fi
  sleep 5
done
if [ -z "$READY" ]; then
  echo "The backend did not become healthy within 20 minutes. Last log lines:"
  sg docker -c "docker compose -f $APP_DIR/deploy/docker-compose.yml logs backend --tail 40" || true
  exit 1
fi

cd deploy
if ! grep -q '^MEDUSA_PUBLISHABLE_KEY=pk_' .env; then
  echo "==> Setting up the store (Egypt region, shipping zones, Cash on Delivery)"
  SEED_OUT="$(sg docker -c "docker compose exec -T backend npx medusa exec ./src/scripts/seed.js" 2>&1 | tee /dev/stderr)"
  PK="$(printf '%s' "$SEED_OUT" | grep -o 'pk_[a-f0-9]*' | tail -1 || true)"
  if [ -n "$PK" ]; then
    sed -i "s/^MEDUSA_PUBLISHABLE_KEY=.*/MEDUSA_PUBLISHABLE_KEY=$PK/" .env
    sg docker -c "docker compose up -d web" >/dev/null
  fi
fi

INVITE=""
if [ -n "${ADMIN_EMAIL:-}" ]; then
  echo "==> Inviting $ADMIN_EMAIL to the dashboard"
  OUT="$(sg docker -c "docker compose exec -T backend npx medusa user -e '$ADMIN_EMAIL' --invite" 2>&1 || true)"
  TOKEN="$(printf '%s' "$OUT" | grep -o 'token=[A-Za-z0-9._-]*' | head -1 | cut -d= -f2 || true)"
  [ -n "$TOKEN" ] && INVITE="http://$IP/app/invite?token=$TOKEN"
fi

echo
echo "================================================================"
echo " Done."
echo "  Website:   http://$IP"
echo "  Dashboard: http://$IP/app"
[ -n "$INVITE" ] && echo "  Set your dashboard password here (valid 24h):" && echo "  $INVITE"
echo " Every commit on main that passes CI now deploys automatically."
echo "================================================================"
