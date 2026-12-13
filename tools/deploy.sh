#!/usr/bin/env bash
# Upload the four BreakIt packages in dependency order, then (optionally) run Setup.
# Usage: REMOTE=https://rpc.onyx.testnets.gno.land:443 CHAINID=onyx-1 KEYPASS_FILE=... ./tools/deploy.sh
# Each package is simulated first; gas-wanted = simulated gas + 20%, fee = 2x the
# chain floor (1 ugnot per 1000 gas). Any re-upload must change the bytes first
# (GPAS drops byte-identical re-uploads).
set -euo pipefail
: "${REMOTE:?}"; : "${CHAINID:?}"; : "${KEYPASS_FILE:?}"
NS=${NS:-g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p} # deployer namespace
KEY=${KEY:-breakit-deployer}
LOG=${LOG:-deploy-$CHAINID.log}
cd "$(dirname "$0")/../gno"
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
add() { # pkgpath dir maxdeposit
  local path=$1 src=$2 dep=$3
  # upload only the package sources (tests stay in the repo)
  local dir="$STAGE/$(echo "$path" | tr '/' '_')"; mkdir -p "$dir"
  find "$src" -maxdepth 1 -type f \( -name '*.gno' -o -name 'gnomod.toml' \) ! -name '*_test.gno' ! -name '*_filetest.gno' -exec cp {} "$dir"/ \;
  echo "== $path" | tee -a "$LOG"
  local sim; sim=$(cat "$KEYPASS_FILE" | gnokey maketx addpkg -pkgpath "$path" -pkgdir "$dir" -gas-wanted 200000000 -gas-fee 400000ugnot \
    -max-deposit "$dep" -chainid "$CHAINID" -remote "$REMOTE" -simulate only -insecure-password-stdin "$KEY" 2>&1 || true)
  local used; used=$(echo "$sim" | awk '/GAS USED/{print $3}')
  if [ -z "$used" ] || [ "$used" = "0" ]; then echo "$sim" | tee -a "$LOG"; echo "simulation failed for $path" | tee -a "$LOG"; return 1; fi
  local want=$(( used * 12 / 10 )); local fee=$(( want / 1000 * 2 + 1 ))
  cat "$KEYPASS_FILE" | gnokey maketx addpkg -pkgpath "$path" -pkgdir "$dir" -gas-wanted "$want" -gas-fee "${fee}ugnot" \
    -max-deposit "$dep" -broadcast -chainid "$CHAINID" -remote "$REMOTE" -insecure-password-stdin "$KEY" 2>&1 | tee -a "$LOG" | grep -E 'OK!|GAS|HEIGHT|TX HASH|STORAGE|Error|error' || true
  sleep ${GAP:-8} # let the next block land so the account sequence is fresh
}
START=${START:-1} # resume from package N (1-4) after a failure
if [ "$START" -le 1 ]; then add gno.land/p/$NS/breakit/rule ./p/rule 5000000ugnot; fi
if [ "$START" -le 2 ]; then add gno.land/r/$NS/breakit/v1 ./r/breakit/v1 20000000ugnot; fi
if [ "$START" -le 3 ]; then add gno.land/p/$NS/breakit/demos ./p/demos 5000000ugnot; fi
if [ "$START" -le 4 ]; then add gno.land/r/$NS/breakit/demos ./r/demos 10000000ugnot; fi
echo "Uploads sent. Check review status (testnet https://gpas.onyx.testnets.gno.land/, mainnet https://gpas.gno.land/), then run Setup with tools/e2e.sh." | tee -a "$LOG"
