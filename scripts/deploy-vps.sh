#!/bin/bash
# Deploy script for Zagroda Alpakoterapii — called by GitHub Actions CI/CD
# ⚠️  NEVER edit files directly on this server. All changes go through git → push → GitHub Actions.
# Last updated: 2026-09-06 — Added drift detection and Stef Dashboard alerts

set -e

STEF_URL="https://stef.futuresolutionsai.com/api/logs"
STEF_KEY="$(grep -E '^STEF_LOG_KEY=' /var/www/Zagroda_adoption/.env 2>/dev/null | head -1 | cut -d= -f2- | tr -d '\r"' || true)"
APP="zagroda-website"
SITE_URL="https://zagrodaalpakoterapii.com"

# Helper: post to Stef Dashboard
stef_log() {
  local level="$1"
  local message="$2"
  curl -s -X POST "$STEF_URL" \
    -H "Content-Type: application/json" \
    -H "X-API-Key: $STEF_KEY" \
    -d "{\"app\":\"$APP\",\"level\":\"$level\",\"message\":\"$message\"}" \
    > /dev/null 2>&1 || true
}

echo "--- 🔄 Starting Auto-Deployment ---"

cd /var/www/Zagroda_adoption

# ── 1. DRIFT DETECTION ──────────────────────────────────────────────────
# Check if someone edited files directly on the server (bypassing git)
echo "--- 🔍 Checking for VPS drift (unauthorized local edits) ---"
DIRTY=$(git status --porcelain 2>/dev/null || echo "")
if [ -n "$DIRTY" ]; then
  echo "⚠️  DRIFT DETECTED — files were edited directly on VPS:"
  echo "$DIRTY"
  stef_log "warn" "⚠️ VPS DRIFT DETECTED during deploy — files were edited directly on server, bypassing GitHub. Reverting to git HEAD. Changed files: $(echo $DIRTY | tr '\n' ', ')"
  # Force revert — git is the single source of truth
  git checkout -- .
  echo "   → Reverted local changes."
fi

# ── 2. PULL LATEST CODE ─────────────────────────────────────────────────
echo "--- 📥 Resetting to latest code ---"
git fetch origin main
git reset --hard origin/main
DEPLOYED_COMMIT=$(git rev-parse --short HEAD)
echo "   → Deployed commit: $DEPLOYED_COMMIT"

# ── 3. REBUILD DOCKER ───────────────────────────────────────────────────
echo "--- 🏗️ Rebuilding and restarting Docker ---"
docker compose build --no-cache
docker compose up -d
docker image prune -f

echo "--- ✅ Deployment Complete (commit: $DEPLOYED_COMMIT) ---"

# ── 4. SMOKE TESTS ──────────────────────────────────────────────────────
echo "--- 🧪 Running smoke tests (waiting 30s for container warmup) ---"
sleep 30

FAIL=0
RESULTS=""
for url in "/" "/en/stay" "/nl/welkom" "/en/discover" "/en/activities" "/sitemap.xml" "/pl"; do
  STATUS="000"
  for attempt in 1 2 3; do
    STATUS=$(curl -o /dev/null -s -w "%{http_code}" "${SITE_URL}${url}")
    if [ "$STATUS" = "200" ] || [ "$STATUS" = "301" ] || [ "$STATUS" = "307" ] || [ "$STATUS" = "308" ]; then
      break
    fi
    sleep 3
  done
  echo "  $url → $STATUS"
  RESULTS="$RESULTS $url:$STATUS"
  if [ "$STATUS" != "200" ] && [ "$STATUS" != "301" ] && [ "$STATUS" != "307" ] && [ "$STATUS" != "308" ]; then
    echo "  ⚠️  WARNING: $url returned $STATUS"
    FAIL=1
  fi
done

# ── 4b. IN-CONTAINER RUNTIME CANARY (EVO-006: ENV + SMTP + WRITABLE PDF) ──
echo "--- 🛡️ Running EVO-006 In-Container Runtime Canary ---"
if ! docker exec zagroda_adoption-web-1 node -e '
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

async function main() {
  const admin = String(process.env.ADMIN_EMAIL || "").toLowerCase();
  if (!admin.includes("jan@futuresolutionsjf.com") || !admin.includes("fura.dorota@wp.pl")) {
    throw new Error("ADMIN_EMAIL missing mandatory recipient (jan@futuresolutionsjf.com / fura.dorota@wp.pl)");
  }
  if (admin.includes("info@zagrodaalpakoterapii.com")) {
    throw new Error("ADMIN_EMAIL still contains dead info@zagrodaalpakoterapii.com");
  }
  for (const k of ["STRIPE_WEBHOOK_SECRET", "SMTP_HOST", "SMTP_USER", "SMTP_PASS"]) {
    if (!process.env[k]) throw new Error("Missing container env: " + k);
  }
  for (const dir of ["/app/public/certificates", "/app/public/vouchers"]) {
    const probe = path.join(dir, ".canary-write-check");
    fs.writeFileSync(probe, "ok");
    fs.unlinkSync(probe);
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "465", 10),
    secure: parseInt(process.env.SMTP_PORT || "465", 10) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.verify();
  console.log("CANARY_OK: ADMIN_EMAIL + SMTP + WRITABLE_PDF_DIRS verified");
}
main().catch((err) => { console.error("CANARY_FAIL:", err); process.exit(1); });
'; then
  echo "  ❌ EVO-006 In-Container Runtime Canary FAILED!"
  stef_log "critical" "❌ EVO-006 Runtime Canary FAILED after deploy (commit: $DEPLOYED_COMMIT) — SMTP/ADMIN_EMAIL/PDF check broken."
  exit 1
fi

# ── 5. GA4 & DOM INTEGRITY VERIFICATION ─────────────────────────────────
echo "--- 🔍 Verifying GA4 analytics & DOM integrity ---"
HTML_OUTPUT=$(curl -s "${SITE_URL}/pl")

HTML_TAG_COUNT=$(echo "$HTML_OUTPUT" | grep -io '<html' | wc -l || echo "0")
HEAD_TAG_COUNT=$(echo "$HTML_OUTPUT" | grep -io '<head' | wc -l || echo "0")
BODY_TAG_COUNT=$(echo "$HTML_OUTPUT" | grep -io '<body' | wc -l || echo "0")
GA4_CHECK=$(echo "$HTML_OUTPUT" | grep -c 'G-V9R1JJYYSG' || echo "0")
CLARITY_CHECK=$(echo "$HTML_OUTPUT" | grep -c 'clarity' || echo "0")

# Check for duplicate <html>, <head>, or <body> tags
if [ "$HTML_TAG_COUNT" -ne 1 ]; then
  echo "  ❌ DOM Integrity Error: Found $HTML_TAG_COUNT <html> tags (expected exactly 1)!"
  FAIL=1
  stef_log "critical" "❌ DOM Integrity Failed after deploy (commit: $DEPLOYED_COMMIT): Found $HTML_TAG_COUNT <html> tags in rendered /pl output."
else
  echo "  ✅ Valid single <html> tag confirmed."
fi

if [ "$HEAD_TAG_COUNT" -ne 1 ]; then
  echo "  ❌ DOM Integrity Error: Found $HEAD_TAG_COUNT <head> tags (expected exactly 1)!"
  FAIL=1
  stef_log "critical" "❌ DOM Integrity Failed after deploy (commit: $DEPLOYED_COMMIT): Found $HEAD_TAG_COUNT <head> tags in rendered /pl output."
else
  echo "  ✅ Valid single <head> tag confirmed."
fi

if [ "$BODY_TAG_COUNT" -ne 1 ]; then
  echo "  ❌ DOM Integrity Error: Found $BODY_TAG_COUNT <body> tags (expected exactly 1)!"
  FAIL=1
  stef_log "critical" "❌ DOM Integrity Failed after deploy (commit: $DEPLOYED_COMMIT): Found $BODY_TAG_COUNT <body> tags in rendered /pl output."
else
  echo "  ✅ Valid single <body> tag confirmed."
fi

# Check GA4 and Clarity tags
if [ "$GA4_CHECK" -ge 1 ]; then
  echo "  ✅ GA4 tracking present ($GA4_CHECK references)"
else
  echo "  ❌ GA4 tracking MISSING!"
  FAIL=1
  stef_log "critical" "❌ GA4 tracking MISSING after deploy (commit: $DEPLOYED_COMMIT). G-V9R1JJYYSG not found in HTML."
fi

if [ "$CLARITY_CHECK" -ge 1 ]; then
  echo "  ✅ Microsoft Clarity present ($CLARITY_CHECK references)"
else
  echo "  ❌ Microsoft Clarity tracking MISSING!"
  FAIL=1
  stef_log "critical" "❌ Microsoft Clarity tracking MISSING after deploy (commit: $DEPLOYED_COMMIT)."
fi

# ── 6. REPORT RESULTS ───────────────────────────────────────────────────
if [ "$FAIL" -eq 0 ]; then
  echo "--- ✅ All smoke tests passed! ---"
  stef_log "info" "✅ Deploy smoke tests passed (commit: $DEPLOYED_COMMIT). Results:$RESULTS GA4:present"
else
  echo "--- ⚠️ Some smoke tests had warnings ---"
  stef_log "warn" "⚠️ Deploy smoke tests had warnings (commit: $DEPLOYED_COMMIT). Results:$RESULTS"
fi
