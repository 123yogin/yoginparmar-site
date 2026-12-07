#!/usr/bin/env bash
# usage: tools/lh.sh <url> <out.json> [desktop]
CHROME_PATH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1)
export CHROME_PATH
EXTRA=""
if [ "${3:-}" = "desktop" ]; then EXTRA="--preset=desktop"; fi
cd /tmp && timeout 280 npx --yes lighthouse "$1" --quiet $EXTRA --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path="$2" > /dev/null 2>&1
node /home/ubuntu/site-builds/C/tools/lhsum.cjs "$2"
