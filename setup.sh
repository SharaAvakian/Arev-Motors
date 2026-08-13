#!/usr/bin/env bash
# Installs and configures everything needed to serve Arev Motors on a
# fresh Ubuntu server: Nginx, the site config, the firewall, and
# (optionally) an HTTPS certificate. Safe to re-run.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Re-run with root privileges if needed (installing packages and editing
# /etc/nginx requires it). Preserves the working directory.
if [[ "${EUID}" -ne 0 ]]; then
  echo "==> Re-running with sudo (required to install packages and configure Nginx)"
  exec sudo --preserve-env=HOME bash "${BASH_SOURCE[0]}" "$@"
fi

cd "${SCRIPT_DIR}"

# ---------------------------------------------------------------------
# Load configuration
# ---------------------------------------------------------------------
if [[ ! -f .env ]]; then
  echo "==> No .env found, creating one from .env.example with defaults"
  cp .env.example .env
fi

set -a
# shellcheck disable=SC1091
source .env
set +a

DEPLOY_PATH="${DEPLOY_PATH:-${SCRIPT_DIR}}"
DOMAIN_NAME="${DOMAIN_NAME:-}"
ENABLE_HTTPS="${ENABLE_HTTPS:-false}"
CONFIGURE_FIREWALL="${CONFIGURE_FIREWALL:-true}"

echo "==> Deploying from: ${DEPLOY_PATH}"
echo "==> Domain: ${DOMAIN_NAME:-<none — will serve over HTTP by IP>}"

# ---------------------------------------------------------------------
# Install Nginx (and certbot if HTTPS was requested)
# ---------------------------------------------------------------------
echo "==> Installing Nginx"
apt-get update -y
apt-get install -y nginx

if [[ "${ENABLE_HTTPS}" == "true" ]]; then
  echo "==> Installing certbot (Let's Encrypt)"
  apt-get install -y certbot python3-certbot-nginx
fi

# ---------------------------------------------------------------------
# Configure the Nginx site
# ---------------------------------------------------------------------
echo "==> Writing Nginx site config"
SERVER_NAME="${DOMAIN_NAME:-_}"
if [[ -n "${DOMAIN_NAME}" ]]; then
  # Serve both the bare domain and www so visitors land on the site
  # either way, instead of only the exact form DNS was pointed at.
  SERVER_NAME="${DOMAIN_NAME} www.${DOMAIN_NAME}"
fi

sed \
  -e "s#__DOMAIN_NAME__#${SERVER_NAME}#g" \
  -e "s#__DEPLOY_PATH__#${DEPLOY_PATH}#g" \
  "${SCRIPT_DIR}/deploy/nginx.conf.template" > /etc/nginx/sites-available/arev-motors

ln -sf /etc/nginx/sites-available/arev-motors /etc/nginx/sites-enabled/arev-motors
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable nginx
systemctl reload nginx 2>/dev/null || systemctl start nginx

# ---------------------------------------------------------------------
# Firewall (ufw). SSH is always allowed first so a misconfiguration
# can't lock you out of the instance.
# ---------------------------------------------------------------------
if [[ "${CONFIGURE_FIREWALL}" == "true" ]] && command -v ufw >/dev/null 2>&1; then
  echo "==> Configuring firewall (ufw)"
  ufw allow OpenSSH
  ufw allow 'Nginx Full'
  ufw --force enable
else
  echo "==> Skipping firewall configuration (CONFIGURE_FIREWALL=false or ufw not installed)"
  echo "    Make sure your AWS Security Group allows inbound TCP 22, 80, and 443."
fi

# ---------------------------------------------------------------------
# HTTPS certificate
# ---------------------------------------------------------------------
if [[ "${ENABLE_HTTPS}" == "true" ]]; then
  if [[ -z "${DOMAIN_NAME}" ]]; then
    echo "==> ENABLE_HTTPS=true but DOMAIN_NAME is empty — skipping certbot."
    echo "    Set DOMAIN_NAME in .env to a domain that already points at this server, then run:"
    echo "    sudo certbot --nginx -d your-domain.com"
  else
    echo "==> Requesting HTTPS certificate for ${DOMAIN_NAME} and www.${DOMAIN_NAME}"
    certbot --nginx -d "${DOMAIN_NAME}" -d "www.${DOMAIN_NAME}" --expand --non-interactive --agree-tos -m "admin@${DOMAIN_NAME}" --redirect && {
      # Certbot's nginx plugin doesn't turn on HTTP/2 or HSTS by itself —
      # both are safe, standard additions once HTTPS is confirmed working,
      # so add them here rather than leaving it as a manual follow-up step.
      echo "==> Enabling HTTP/2 and HSTS"
      sed -i \
        -e 's/listen \[::\]:443 ssl ipv6only=on;$/listen [::]:443 ssl http2 ipv6only=on;/' \
        -e 's/listen 443 ssl;$/listen 443 ssl http2;/' \
        /etc/nginx/sites-available/arev-motors
      grep -q "Strict-Transport-Security" /etc/nginx/sites-available/arev-motors || sed -i \
        '/add_header Referrer-Policy/a\    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;' \
        /etc/nginx/sites-available/arev-motors
      nginx -t && systemctl reload nginx
    } || {
      echo "==> certbot failed — this usually means DNS for ${DOMAIN_NAME} and/or www.${DOMAIN_NAME} isn't pointed at this server yet."
      echo "    The site is still up over HTTP. Once DNS is ready, run:"
      echo "    sudo certbot --nginx -d ${DOMAIN_NAME} -d www.${DOMAIN_NAME}"
    }
  fi
fi

echo ""
echo "==> Setup complete."
echo "    Run ./start.sh to (re)start the web server, or it may already be running."
