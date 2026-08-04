#!/usr/bin/env bash
# Starts (or reloads) the web server serving Arev Motors.
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  exec sudo bash "${BASH_SOURCE[0]}" "$@"
fi

if systemctl is-active --quiet nginx; then
  echo "==> Nginx is already running, reloading config instead"
  nginx -t
  systemctl reload nginx
else
  echo "==> Starting Nginx"
  systemctl start nginx
fi

systemctl status nginx --no-pager -l | head -n 5
echo ""
echo "==> Arev Motors is live."
