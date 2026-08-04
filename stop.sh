#!/usr/bin/env bash
# Gracefully stops the web server serving Arev Motors.
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  exec sudo bash "${BASH_SOURCE[0]}" "$@"
fi

if systemctl is-active --quiet nginx; then
  echo "==> Stopping Nginx"
  systemctl stop nginx
  echo "==> Stopped."
else
  echo "==> Nginx is not running."
fi
