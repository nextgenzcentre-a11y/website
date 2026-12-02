#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
npm ci --prefix scripts/public-build --no-audit --no-fund
npm install --prefix scripts/public-image-build --no-package-lock --no-audit --no-fund
npm run --prefix scripts/public-build build
rm -rf scripts/public-build/node_modules scripts/public-image-build/node_modules
