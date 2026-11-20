#!/usr/bin/env bash
# Read-only: what would `git push origin astro-migration` send? Prints the commit range, file groups, protected-file check and a secret scan.
# Run immediately before any approved push. Usage: bash scripts/push_manifest.sh [remote-ref=origin/astro-migration]
set -u
REF="${1:-origin/astro-migration}"
echo "branch: $(git rev-parse --abbrev-ref HEAD)   remote ref: $REF ($(git rev-parse --short "$REF"))   local HEAD: $(git rev-parse --short HEAD)"
echo "commits to push: $(git rev-list --count "$REF"..HEAD)"; git log --oneline "$REF"..HEAD
echo; echo "files: $(git diff --name-only "$REF"..HEAD | wc -l | tr -d ' ')  $(git diff --shortstat "$REF"..HEAD)"
echo "by top-level folder:"; git diff --name-only "$REF"..HEAD | awk -F/ '{print ($2==""?$1:$1"/"$2)}' | sort | uniq -c | sort -rn | head -14
echo; echo "protected files changed in this range (must be empty): $(git diff --name-only "$REF"..HEAD -- vercel.json sanity.config.ts sanity.cli.ts src public package.json package-lock.json content | tr '\n' ' ')"
echo; echo "secret scan of the diff to be pushed:"
if git diff "$REF"..HEAD | grep -nE "sk[A-Za-z0-9]{100,}|hooks\.vercel\.com/|BEGIN (RSA|OPENSSH|PRIVATE)|x-vercel-protection-bypass[\"']?[:=] *[\"'][A-Za-z0-9]{20,}|VERCEL_OIDC_TOKEN *= *[A-Za-z0-9._-]{20,}"; then echo "  !! POSSIBLE SECRET FOUND"; else echo "  clean (patterns: Sanity-token shape, deploy-hook URL, private keys, bypass secret, OIDC token)"; fi
echo "env-style files tracked: $(git ls-files | grep -E '(^|/)\.env' | tr '\n' ' ')"
echo "untracked files that are NOT ignored (should be empty): $(git ls-files --others --exclude-standard | tr '\n' ' ')"
