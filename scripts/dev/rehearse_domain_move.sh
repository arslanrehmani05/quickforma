#!/usr/bin/env bash
# Rehearses MOVING a domain between two DISPOSABLE Vercel projects (never the production project). No DNS is involved:
# the domain is a free <name>.vercel.app name that this team can attach to a project.
# Mechanism = `vercel domains add <domain> <project> --force` (the production-accurate one: the domain then follows the project's production deployments;
# `vercel alias set` only pins one deployment and does not follow future deployments).
# Usage:
#   bash scripts/dev/rehearse_domain_move.sh <dirA-linked-to-projA> <dirB-linked-to-projB> <projA-name> <projB-name> <domain-host> <projA-id> <projB-id>
# Marker: the page title. Project B serves a trivial page titled REHEARSAL-B; project A serves the real site (title contains QuickForma).
set -u
DA="$1"; DB="$2"; NA="$3"; NB="$4"; HOST="$5"; PA="$6"; PB="$7"
secret() { (cd "$DA" && npx --yes vercel@latest api "/v9/projects/$1" --raw 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const b=JSON.parse(s).protectionBypass||{};const e=Object.entries(b).find(([,v])=>v.scope==="automation-bypass");process.stdout.write(e?e[0]:"")})'); }
SA="$(secret "$PA")"; SB="$(secret "$PB")"
probe() { for S in "$SA" "$SB"; do [ -z "$S" ] && continue; T="$(curl -s -m 15 -H "x-vercel-protection-bypass: $S" "https://$HOST/" | grep -o '<title>[^<]*</title>' | head -1)"; [ -n "$T" ] && { echo "$T"; return; }; done; echo "(no title)"; }
want() { for i in $(seq 1 60); do case "$(probe)" in *"$1"*) echo $(( $(date +%s) - $2 )); return 0;; esac; sleep 3; done; echo TIMEOUT; return 1; }
move() { # $1 dir to run from, $2 project NAME to assign the domain to, $3 expected title fragment
  local t out; t=$(date +%s)
  out="$(cd "$1" && npx --yes vercel@latest domains add "$HOST" "$2" --force 2>&1 | grep -E "Success|Error|assigned|moved|Added|already" | head -2 | cut -c1-170)"
  echo "   ${out:-(no status line)}"
  echo "   command took $(( $(date +%s) - t )) s; marker '$3' visible after $(want "$3" "$t") s"
}
echo "1. domain -> project A (real site)";                move "$DA" "$NA" "QuickForma"
echo "2. MOVE the domain to project B (different project)"; move "$DB" "$NB" "REHEARSAL-B"
echo "3. MOVE BACK to project A (the rollback)";            move "$DA" "$NA" "QuickForma"
echo "final probe: $(probe)"
