#!/usr/bin/env bash
# Restarts the web server serving Arev Motors.
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  exec sudo bash "${BASH_SOURCE[0]}" "$@"
fi

echo "==> Restarting Nginx"
nginx -t
systemctl restart nginx
systemctl status nginx --no-pager -l | head -n 5
echo ""
echo "==> Restarted."
