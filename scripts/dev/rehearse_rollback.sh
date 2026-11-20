#!/usr/bin/env bash
# Rollback rehearsal on a DISPOSABLE Vercel project only (never run against the production project).
# Usage: bash scripts/dev/rehearse_rollback.sh <linked-folder> <project-id> <stable-host> <old-deployment-url> <new-deployment-url>
#   <linked-folder>  a folder linked (vercel link) to the throw-away project
#   <stable-host>    the project's production alias, e.g. quickforma-astro-preview.vercel.app
# IMPORTANT (learned in rehearsal): <old> and <new> must both be READY PRODUCTION deployments. After an instant rollback Vercel pauses assigning new
# deployments to the production domain; promoting a PREVIEW deployment only builds another unassigned production deployment. Roll forward by
# promoting an existing Ready production deployment.
# Marker: /mind?game=math-sprint redirects to /mind/math-sprint (new config) or /mind/math-sprint?game=math-sprint (old config).
set -u
DIR="$1"; PID="$2"; HOST="$3"; OLD="$4"; NEW="$5"
cd "$DIR" || exit 2
SECRET="$(npx --yes vercel@latest api "/v9/projects/$PID" --raw 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const b=JSON.parse(s).protectionBypass||{};process.stdout.write(Object.entries(b).find(([,v])=>v.scope==="automation-bypass")[0])})')"
probe() { curl -s -m 15 -o /dev/null -D - -H "x-vercel-protection-bypass: $SECRET" "https://$HOST/mind?game=math-sprint" | tr -d '\r' | awk -F': ' 'tolower($1)=="location"{print $2}'; }
wait_for() { # $1 expected location, $2 start epoch ; prints seconds until observed
  for i in $(seq 1 120); do [ "$(probe)" = "$1" ] && { echo $(( $(date +%s) - $2 )); return 0; }; sleep 2; done; echo "TIMEOUT"; return 1; }
echo "baseline  : $(probe)"
t=$(date +%s); npx --yes vercel@latest promote "$NEW" --yes --timeout 3m > /dev/null 2>&1; echo "promote   : command took $(( $(date +%s) - t )) s; new behaviour visible after $(wait_for /mind/math-sprint "$t") s"
t=$(date +%s); npx --yes vercel@latest rollback "$OLD" --yes --timeout 3m > /dev/null 2>&1; echo "rollback  : command took $(( $(date +%s) - t )) s; old behaviour visible after $(wait_for '/mind/math-sprint?game=math-sprint' "$t") s"
t=$(date +%s); npx --yes vercel@latest promote "$NEW" --yes --timeout 3m > /dev/null 2>&1; echo "re-promote: command took $(( $(date +%s) - t )) s; new behaviour visible after $(wait_for /mind/math-sprint "$t") s"
