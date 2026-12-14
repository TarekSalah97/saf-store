#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 server (Oracle Cloud Always Free, Arm).
# Run as the default "ubuntu" user:  bash server-setup.sh
set -euo pipefail

REPO="git@github.com:TarekSalah97/saf-store.git"
APP_DIR="$HOME/saf-store"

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

echo "==> Creating SSH keys"
mkdir -p ~/.ssh && chmod 700 ~/.ssh
# Key the server uses to pull the private repo (read-only GitHub deploy key)
[ -f ~/.ssh/github_repo ] || ssh-keygen -q -t ed25519 -N "" -C "saf-server" -f ~/.ssh/github_repo
grep -q "Host github.com" ~/.ssh/config 2>/dev/null || cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/github_repo
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
ssh-keyscan -t ed25519 github.com >> ~/.ssh/known_hosts 2>/dev/null
# Key GitHub Actions uses to log in here and deploy
if [ ! -f ~/.ssh/gh_actions ]; then
  ssh-keygen -q -t ed25519 -N "" -C "github-actions-deploy" -f ~/.ssh/gh_actions
  cat ~/.ssh/gh_actions.pub >> ~/.ssh/authorized_keys
fi

echo
echo "================================================================"
echo " STEP A: add this key on GitHub → saf-store → Settings → Deploy keys"
echo "         → Add deploy key (title: server, leave write access OFF)"
echo "================================================================"
cat ~/.ssh/github_repo.pub
echo
read -rp "Press Enter after adding the deploy key on GitHub... "

echo "==> Cloning the repository"
[ -d "$APP_DIR/.git" ] || git clone "$REPO" "$APP_DIR"

IP="$(curl -fsS https://api.ipify.org || hostname -I | awk '{print $1}')"
if [ ! -f "$APP_DIR/deploy/.env" ]; then
  cat > "$APP_DIR/deploy/.env" <<EOF
DOMAIN=:80
SITE_URL=http://$IP
POSTGRES_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$(openssl rand -hex 32)
COOKIE_SECRET=$(openssl rand -hex 32)
MEDUSA_PUBLISHABLE_KEY=
EOF
  chmod 600 "$APP_DIR/deploy/.env"
fi

echo "==> Scheduling nightly database backups"
( crontab -l 2>/dev/null | grep -v backup.sh; echo "0 3 * * * $APP_DIR/deploy/backup.sh >> $HOME/backup.log 2>&1" ) | crontab -

echo "==> First deploy (takes a few minutes)"
chmod +x "$APP_DIR"/deploy/*.sh
sudo -u "$USER" sg docker -c "$APP_DIR/deploy/deploy.sh"

echo "==> Waiting for the store backend to start"
for _ in $(seq 1 60); do curl -fsS http://localhost/health >/dev/null 2>&1 && break; sleep 5; done

cd "$APP_DIR/deploy"
if ! grep -q '^MEDUSA_PUBLISHABLE_KEY=pk_' .env; then
  echo "==> Setting up the store (Egypt region, shipping zones, Cash on Delivery)"
  SEED_OUT="$(sg docker -c "docker compose exec -T backend npx medusa exec ./src/scripts/seed.js" 2>&1 | tee /dev/stderr)"
  PK="$(printf '%s' "$SEED_OUT" | grep -o 'pk_[a-f0-9]*' | tail -1 || true)"
  if [ -n "$PK" ]; then
    sed -i "s/^MEDUSA_PUBLISHABLE_KEY=.*/MEDUSA_PUBLISHABLE_KEY=$PK/" .env
    sg docker -c "docker compose up -d web" >/dev/null
  fi

  echo
  echo "==> Create your dashboard login"
  read -rp "Admin email: " ADMIN_EMAIL
  read -rsp "Admin password (min 8 chars): " ADMIN_PASS; echo
  sg docker -c "docker compose exec -T backend npx medusa user -e '$ADMIN_EMAIL' -p '$ADMIN_PASS'"
  unset ADMIN_PASS
fi
cd "$HOME"

echo
echo "================================================================"
echo " STEP B: add these on GitHub → saf-store → Settings →"
echo "         Secrets and variables → Actions → New repository secret"
echo "================================================================"
echo "SSH_HOST = $IP"
echo "SSH_USER = $USER"
echo "SSH_KEY  = (everything below, including the BEGIN and END lines)"
cat ~/.ssh/gh_actions
echo
echo "Done."
echo "  Website:   http://$IP"
echo "  Dashboard: http://$IP/app"
