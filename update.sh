#!/usr/bin/env bash
# Pulls the latest changes from git and reloads the web server.
# Run this as the deploy user (not root) — it only asks for sudo for the
# final reload step.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${SCRIPT_DIR}"

if [[ "${EUID}" -eq 0 ]]; then
  echo "==> Note: running as root. 'git pull' will run as root too, which is fine"
  echo "    but means future non-root pulls may hit permission errors on this"
  echo "    checkout. Prefer running update.sh as the user that owns the repo."
fi

echo "==> Pulling latest changes"
git pull --ff-only

echo "==> Reloading Nginx to pick up any config or content changes"
if [[ "${EUID}" -ne 0 ]]; then
  sudo nginx -t
  sudo systemctl reload nginx
else
  nginx -t
  systemctl reload nginx
fi

echo "==> Update complete."
