#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"

login() {
  local email="$1"
  curl -s -X POST "$BASE_URL/auth/login" \
    -H 'content-type: application/json' \
    -d "{\"email\":\"$email\",\"password\":\"Password123!\"}" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p'
}

ALICE_TOKEN="$(login 'alice@acme.local')"
DAVE_TOKEN="$(login 'dave-analyst@globex.local')"

echo "== Scenario 1: Profile leak (vuln) =="
curl -s "$BASE_URL/api/vuln/users/2/profile" -H "Authorization: Bearer $ALICE_TOKEN"
echo -e "\n\n== Scenario 1 secure (should fail) =="
curl -s -i "$BASE_URL/api/secure/users/2/profile" -H "Authorization: Bearer $ALICE_TOKEN"

echo -e "\n\n== Scenario 4: Cross-tenant report (vuln) =="
curl -s "$BASE_URL/api/vuln/tenants/acme/reports/rpt-acme-1" -H "Authorization: Bearer $DAVE_TOKEN"
echo -e "\n\n== Scenario 4 secure (should fail) =="
curl -s -i "$BASE_URL/api/secure/tenants/acme/reports/rpt-acme-1" -H "Authorization: Bearer $DAVE_TOKEN"

echo -e "\n"
