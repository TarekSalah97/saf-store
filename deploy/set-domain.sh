#!/usr/bin/env bash
# Point the site at a domain and turn on HTTPS. Run on the server:
#   bash ~/saf-store/deploy/set-domain.sh example.com
#
# Before running: the domain's DNS must have an A record for "@" (and "www") pointing to this
# server's public IP. With Cloudflare, keep the record "DNS only" (grey cloud) until HTTPS works.
#
# What it does: sets DOMAIN and SITE_URL in deploy/.env, then rebuilds the storefront (the site URL
# is baked into it) and restarts everything. Caddy then gets free Let's Encrypt certificates for
# <domain> and www.<domain> (both serve the site; <domain> is the main address).
# The old http://<IP> address stops serving the site.
set -euo pipefail

DOMAIN="${1:-}"
DOMAIN="${DOMAIN#http://}"; DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN#www.}"; DOMAIN="${DOMAIN%%/*}"
DOMAIN="$(printf '%s' "$DOMAIN" | tr '[:upper:]' '[:lower:]')"
if ! printf '%s' "$DOMAIN" | grep -Eq '^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$'; then
  echo "Usage: $0 example.com"
  exit 1
fi

cd "$(dirname "$0")"
test -f .env || { echo "deploy/.env missing — run server-setup.sh first"; exit 1; }

IP="$(curl -fsS https://api.ipify.org || true)"
RESOLVED="$(getent ahostsv4 "$DOMAIN" | awk '{print $1; exit}' || true)"
if [ -n "$IP" ] && [ "$RESOLVED" != "$IP" ]; then
  echo "Warning: $DOMAIN resolves to '${RESOLVED:-nothing}', but this server is $IP."
  echo "HTTPS will only work once the DNS A record points here (and Cloudflare proxy is off)."
  read -r -p "Continue anyway? [y/N] " ok
  [ "$ok" = "y" ] || [ "$ok" = "Y" ] || exit 1
fi

set_var() {
  if grep -q "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
}
cp .env ".env.bak.$(date +%Y%m%d%H%M%S)"
# Caddy substitutes {$DOMAIN} as text, so a comma list serves both names with their own certificates.
set_var DOMAIN "\"$DOMAIN, www.$DOMAIN\""
set_var SITE_URL "https://$DOMAIN"

exec 9>/tmp/saf-deploy.lock
flock 9
./deploy.sh
docker compose up -d --force-recreate backend caddy

echo "Waiting for HTTPS (certificate can take a minute)…"
for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null "https://$DOMAIN/health"; then
    echo "Done: https://$DOMAIN  (dashboard: https://$DOMAIN/app)"
    exit 0
  fi
  sleep 5
done
echo "Site restarted but HTTPS isn't answering yet. Check: docker compose -f $(pwd)/docker-compose.yml logs caddy --tail 30"
