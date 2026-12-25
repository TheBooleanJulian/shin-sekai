#!/bin/sh
# Copies Straits Run's shared folders into packages/drive-core and records the commit.
# Usage: npm run sync:drive-core -- <path to a straits-run checkout> <commit>
set -eu
SR="${1:?path to a straits-run checkout}"; COMMIT="${2:?commit, as in git rev-parse --short HEAD}"
DEST="$(dirname "$0")/../packages/drive-core"
for d in roads vehicle input core audio traffic; do rm -rf "$DEST/src/$d"; cp -R "$SR/src/$d" "$DEST/src/$d"; done
mkdir -p "$DEST/src/game" "$DEST/tools"
cp "$SR/src/game/netfile.ts" "$DEST/src/game/netfile.ts"
cp "$SR/tools/svy21.mjs" "$DEST/tools/svy21.mjs"
sed -i.bak -E "s/\"version\": \"[^\"]+\"/\"version\": \"0.1.0-straits-run.$COMMIT\"/" "$DEST/package.json" && rm -f "$DEST/package.json.bak"
echo "Copied Straits Run $COMMIT. Update the commit in packages/drive-core/README.md, then run npm test and npm run build."
