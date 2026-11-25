#!/usr/bin/env bash
# Desplega l'API de fotos de Lavabos FIB en aquest servidor, des de /var/www/lavabos-fib-api:
#   bash scripts/deploy.sh
# Després de reiniciar genera les miniatures que falten (només les noves o canviades).
set -euo pipefail
export PATH="$HOME/.bun/bin:$PATH"
cd "$(dirname "$0")/.."

git pull --ff-only origin main
bun install --frozen-lockfile
bun run build
pm2 restart api.lavabos-fib --update-env
set -a; . ./.env; set +a
bun run miniatures
echo "Desplegat: $(git log --oneline -1)"
