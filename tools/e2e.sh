#!/usr/bin/env bash
# BreakIt live end-to-end run: Setup demos, fund a bounty, the hunter
# seals and reveals a breaking input, wait for the settle window, settle.
# Usage: REMOTE=... CHAINID=... KEYPASS_FILE=... ./tools/e2e.sh
# Needs keys breakit-deployer and breakit-hunter in the local gnokey
# keybase. KEYPASS_FILE is the keybase password file (never commit it).
set -euo pipefail
: "${REMOTE:?}"; : "${CHAINID:?}"; : "${KEYPASS_FILE:?}"
ADDR=g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p
HUB=gno.land/r/$ADDR/breakit/v1
DEMOS=gno.land/r/$ADDR/breakit/demos
HUNTER=$(gnokey list | awk '/breakit-hunter /{for(i=1;i<=NF;i++) if($i=="addr:") print $(i+1)}')
GAS="-gas-fee ${GASFEE:-1000000ugnot} -gas-wanted ${GASWANTED:-150000000}"
LOG=${LOG:-e2e-$CHAINID.log}
call() { # key func pkg args...
  local key=$1 fn=$2 pkg=$3; shift 3
  local a=(); for x in "$@"; do a+=(-args "$x"); done
  local s=(); if [ -n "${SEND:-}" ]; then s=(-send "$SEND"); fi
  echo "-- $fn $*" >> "$LOG"
  cat "$KEYPASS_FILE" | gnokey maketx call -pkgpath "$pkg" -func "$fn" "${a[@]}" $GAS "${s[@]}" \
    -broadcast -chainid "$CHAINID" -remote "$REMOTE" -insecure-password-stdin "$key" 2>&1 | tee -a "$LOG" | grep -E 'OK!|GAS USED|HEIGHT|TX HASH|Error|error|panic' || true
}
ID=${ID:-1}
INPUT=${INPUT:-18446744073709551616}
SALT=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')
SEAL=$(printf '%s' "breakit/v1|$CHAINID|$HUB|$ID|$HUNTER|${#INPUT}|$INPUT|$SALT" | sha256sum | cut -d' ' -f1)
if [ -z "${SKIP_SETUP:-}" ]; then echo "== Setup demos"; call breakit-deployer Setup $DEMOS; fi
echo "== Fund bounty $ID"; SEND=${POT:-3000000ugnot} call breakit-deployer Fund $HUB $ID
echo "== Commit seal"; call breakit-hunter Commit $HUB $ID $SEAL
sleep ${BLOCKWAIT:-8}
echo "== Reveal"; call breakit-hunter Reveal $HUB $ID "$INPUT" "$SALT"
echo "== Wait for the settle window"; sleep ${SETTLEWAIT:-120}
echo "== Settle"; call breakit-hunter Settle $HUB $ID
gnokey query vm/qeval -data "$HUB.GetBounty($ID)" -remote "$REMOTE" | tee -a "$LOG"
