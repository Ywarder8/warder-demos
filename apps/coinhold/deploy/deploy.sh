#!/usr/bin/env bash
# Builds Coinhold's worker and deploys it to Cloudflare Pages (project "coinhold" by default).
#
#   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... apps/coinhold/deploy/deploy.sh [project]
#
# The token needs "Cloudflare Pages: Edit". Creates the project on first run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
PROJECT="${1:-coinhold}"
: "${CLOUDFLARE_ACCOUNT_ID:?set CLOUDFLARE_ACCOUNT_ID}"
: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"
BASE="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects"
AUTH="Authorization: Bearer $CLOUDFLARE_API_TOKEN"
json() { node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{const j=JSON.parse(d);if(!j.success){console.error(JSON.stringify(j.errors));process.exit(1)}console.log(eval(process.argv[1]))})' "$1"; }

node apps/coinhold/deploy/build-worker.js

if ! curl -fsS "$BASE/$PROJECT" -H "$AUTH" >/dev/null 2>&1; then
  echo "creating project $PROJECT"
  curl -fsS -X POST "$BASE" -H "$AUTH" -H 'content-type: application/json' \
    -d "{\"name\":\"$PROJECT\",\"production_branch\":\"main\"}" | json 'j.result.subdomain'
fi

ID=$(curl -fsS -X POST "$BASE/$PROJECT/deployments" -H "$AUTH" \
  -F 'manifest={}' -F 'branch=main' \
  -F "_worker.js=@dist/coinhold-worker/_worker.js;filename=_worker.js;type=application/javascript+module" | json 'j.result.id')
echo "deployment $ID"
for _ in $(seq 1 30); do
  STAGE=$(curl -fsS "$BASE/$PROJECT/deployments/$ID" -H "$AUTH" | json 'j.result.latest_stage.name+" "+j.result.latest_stage.status')
  echo "  $STAGE"
  case "$STAGE" in "deploy success") echo "live: https://$PROJECT.pages.dev/"; exit 0;; *failure*) exit 1;; esac
  sleep 4
done
echo "timed out waiting for the deployment"; exit 1
