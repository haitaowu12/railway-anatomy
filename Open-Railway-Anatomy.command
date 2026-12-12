#!/bin/zsh
set -eu
cd "${0:A:h}"
for location in "$HOME"/.nvm/versions/node/v24.*/bin(Nn) /opt/homebrew/opt/node@24/bin /usr/local/opt/node@24/bin /opt/homebrew/bin /usr/local/bin; do
  if [[ -x "$location/node" && "$("$location/node" -p 'process.versions.node.split(".")[0]')" == 24 ]]; then
    export PATH="$location:$PATH"
    break
  fi
done
if ! command -v node >/dev/null || [[ "$(node -p 'process.versions.node.split(".")[0]')" != 24 ]]; then
  print 'Please install Node.js 24 to run this local preview.'
  exit 1
fi
if [[ ! -f build/release.json ]]; then
  node scripts/build-release.mjs
fi
exec node scripts/preview.mjs --open
