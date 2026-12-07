#!/usr/bin/env bash
# Deploy dist/ to the preview-c branch only (never production), from a temp copy.
set -euo pipefail
cd "$(dirname "$0")/.."
D=$(mktemp -d)
cp -r dist/. "$D"/
cd "$D"
npx --yes wrangler@4.40.0 pages deploy "$D" --project-name yoginparmar --branch preview-c --commit-dirty=true 2>&1 | grep -i "alias\|complete\|error"
