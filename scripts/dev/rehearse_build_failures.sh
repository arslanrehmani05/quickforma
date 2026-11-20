#!/usr/bin/env bash
# Rehearses build failure and recovery paths of the Encyclopedia pipeline with a throw-away cache (pilot build, ~1 min each).
# Usage: bash scripts/dev/rehearse_build_failures.sh   (run from the repository root; needs network for the first build only)
set -u
WORK="$(mktemp -d)"; export ASTRO_PILOT_ONLY=1 ENCYCLOPEDIA_CACHE_DIR="$WORK/cache"
build() { ASTRO_OUT_DIR="$WORK/out-$1" npm run astro:build > "$WORK/$1.log" 2>&1; echo "$?"; }
echo "1 clean build (fills cache)            exit $(build r1)   (expect 0)"
echo "2 Sanity unreachable, stale not allowed exit $(SANITY_API_HOST=127.0.0.1:9 build r2)   (expect 1: never ship a missing Encyclopedia)"
echo "3 Sanity unreachable, ALLOW_STALE=1    exit $(ENCYCLOPEDIA_ALLOW_STALE=1 SANITY_API_HOST=127.0.0.1:9 build r3)   (expect 0, same manifest as build 1)"
cmp -s "$WORK/out-r1/build-manifest.json" "$WORK/out-r3/build-manifest.json" && echo "   stale build manifest identical to build 1" || echo "   MANIFEST DIFFERS"
f="$(ls "$ENCYCLOPEDIA_CACHE_DIR/docs" | head -1)"; head -c 40 "$ENCYCLOPEDIA_CACHE_DIR/docs/$f" > "$WORK/x" && mv "$WORK/x" "$ENCYCLOPEDIA_CACHE_DIR/docs/$f"
echo "4 corrupted cache file                 exit $(build r4)   (expect 0, the file is re-fetched)"
grep -o "([0-9]* fetched, [0-9]* cached)" "$WORK/r4.log" | head -1
echo "5 repeat build                         exit $(build r5)   (expect 0)"
echo "   differences vs build 1: $(diff -rq "$WORK/out-r1" "$WORK/out-r5" | wc -l)   (expect 0: deterministic output)"
echo "workdir: $WORK (delete when done)"
