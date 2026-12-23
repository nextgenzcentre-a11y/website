#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

# Targeted retry before the public-site build. Only an explicitly named production commit runs it.
if [[ "${VERCEL_ENV:-}" == "production" && "${VERCEL_GIT_COMMIT_REF:-}" == "mai" && "${VERCEL_GIT_COMMIT_MESSAGE:-}" == NEXORA_CJ_NATIVE_OPTION_RETRY_20261207* ]]; then
 node scripts/public-build/nexora-cj-native-option-retry.mjs || echo '[NEXORA-CJ] native option retry stopped'
fi


# Authorized, bounded NEXORA catalogue expansion. Normal builds do not source products.
if [[ "${VERCEL_ENV:-}" == "production" && "${VERCEL_GIT_COMMIT_REF:-}" == "mai" && "${VERCEL_GIT_COMMIT_MESSAGE:-}" == NEXORA_CJ_TREND_EXPANSION_20261207* ]]; then
 node scripts/public-build/nexora-cj-trend-expansion.mjs || echo '[NEXORA-CJ] expansion stopped'
fi

npm ci --prefix scripts/public-build --no-audit --no-fund
npm install --prefix scripts/public-image-build --no-package-lock --no-audit --no-fund
npm run --prefix scripts/public-build build
node scripts/public-build/guide-clean-urls.cjs
node scripts/public-build/multilingual-guides.cjs
node scripts/public-build/winter-camp-regional.cjs
node scripts/public-build/guide-editions.cjs
node scripts/public-build/winter-camp.test.cjs
node scripts/public-build/multilingual-guides.test.cjs
node scripts/public-build/opt-in-analytics.test.cjs
node scripts/public-build/opt-in-analytics.cjs
rm -rf scripts/public-build/node_modules scripts/public-image-build/node_modules

# Explicit one-time operator action only; normal production and preview builds skip it.
if [[ "${VERCEL_ENV:-}" == "production" && "${VERCEL_GIT_COMMIT_REF:-}" == "mai" && "${VERCEL_GIT_COMMIT_MESSAGE:-}" == NEXORA_CJ_CONNECT_EXISTING_20261206* ]]; then
  node scripts/public-build/nexora-cj-reconcile.mjs || echo '[NEXORA-CJ] reconciliation did not complete'
fi

if [[ "${VERCEL_ENV:-}" == "production" && "${VERCEL_GIT_COMMIT_REF:-}" == "mai" && "${VERCEL_GIT_COMMIT_MESSAGE:-}" == NEXORA_CJ_LIST_PILOT_20261206* ]]; then
  node scripts/public-build/nexora-cj-list-pilot.mjs || echo '[NEXORA-CJ] listing pilot stopped'
fi

if [[ "${VERCEL_ENV:-}" == "production" && "${VERCEL_GIT_COMMIT_REF:-}" == "mai" && "${VERCEL_GIT_COMMIT_MESSAGE:-}" == NEXORA_CJ_PULL_AUDIT_20261206* ]]; then
  node scripts/public-build/nexora-cj-pull-audit.mjs || echo '[NEXORA-CJ] refresh stopped'
fi

if [[ "${VERCEL_ENV:-}" == "production" && "${VERCEL_GIT_COMMIT_REF:-}" == "mai" && "${VERCEL_GIT_COMMIT_MESSAGE:-}" == NEXORA_CJ_STOCKED_REPLACEMENTS_20261206* ]]; then
  node scripts/public-build/nexora-cj-stocked-replacements.mjs || echo '[NEXORA-CJ] replacement search stopped'
fi
