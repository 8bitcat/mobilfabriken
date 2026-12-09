#!/usr/bin/env bash
# Driftsätter servern server/empire på Cloudflare (Workers + KV + egen domän empire.8bitcat.io).
# Körs i Git Bash:  bash tools/empire-deploy.sh [--secrets]
# Token: .secrets/cloudflare-workers.txt (samma som CAP). --secrets sätter APNS_KEY och ADMIN_HEMLIG.
set -euo pipefail
cd "$(dirname "$0")/../server/empire"
export CLOUDFLARE_API_TOKEN="$(tr -d '\r\n ' < /c/Users/palss/.secrets/cloudflare-workers.txt)"
# wrangler: projektets egen, annars CAP:s (npm install är mycket långsam på den här datorn)
export WRANGLER_SEND_METRICS=false
if [ -x node_modules/.bin/wrangler ]; then W=node_modules/.bin/wrangler; else W=/d/CAPOnline/server/cap-push/node_modules/.bin/wrangler; fi
ACC="$("$W" whoami 2>/dev/null | grep -oE '[0-9a-f]{32}' | head -1)"
export CLOUDFLARE_ACCOUNT_ID="$ACC"
echo "konto: ${ACC:0:6}…"
if grep -q 'id = "KV_ID"' wrangler.toml; then
  KV="$("$W" kv namespace create EMP 2>&1 | grep -oE '[0-9a-f]{32}' | head -1 || true)"
  [ -n "$KV" ] || { echo "kunde inte skapa KV-namnrymden"; exit 1; }
  sed -i "s/id = \"KV_ID\"/id = \"$KV\"/" wrangler.toml
  echo "KV: ${KV:0:6}…"
fi
"$W" deploy 2>&1 | grep -vE "^\s*$" | tail -4
if [ "${1:-}" = "--secrets" ]; then
  tr -d '\r' < /c/Users/palss/Downloads/AuthKey_LSUKCX663J.p8 | "$W" secret put APNS_KEY > /dev/null && echo "APNS_KEY satt"
  [ -s /c/Users/palss/.secrets/empire-admin.txt ] || python -c "import secrets; print(secrets.token_hex(16))" > /c/Users/palss/.secrets/empire-admin.txt
  tr -d '\r\n' < /c/Users/palss/.secrets/empire-admin.txt | "$W" secret put ADMIN_HEMLIG > /dev/null && echo "ADMIN_HEMLIG satt"
fi
echo "---"; sleep 3; curl -s https://empire.8bitcat.io/ || true; echo
