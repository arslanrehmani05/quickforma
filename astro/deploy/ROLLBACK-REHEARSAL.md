# Rollback rehearsal: evidence and procedure (Stage 80–90)

Performed ONLY on the disposable project `quickforma-astro-preview`. The production project `quickforma`, its domains and DNS were not touched. Reproduce with
`bash scripts/dev/rehearse_rollback.sh <linked-folder> <project-id> <stable-host> <old-production-deployment-url> <new-production-deployment-url>` (needs a folder linked to the throw-away project).

## What was rehearsed
Observable marker: `GET /mind?game=math-sprint` on the project's stable production host. Old deployment answers `Location: /mind/math-sprint?game=math-sprint`; new deployment answers `Location: /mind/math-sprint`.
| Step | Command | Result |
| --- | --- | --- |
| Baseline | n/a | old behaviour served (`/mind/math-sprint?game=math-sprint`) |
| Release (promote new deployment) | `vercel promote <new>` | command 5 s; new behaviour visible after **16 s** |
| **Rollback** to the previous production deployment | `vercel rollback <old>` | command 19 s; old behaviour visible after **19 s** |
| Roll forward (first attempt) | `vercel promote <preview deployment>` | **did not take effect** in 4 minutes (see lesson 1) |
| Roll forward (correct) | `vercel promote <Ready production deployment>` | command 27 s; new behaviour visible after **27 s** |
| End-state verification | `node scripts/verify_preview.mjs https://quickforma-astro-preview.vercel.app` | 564 of 564 checks passed |
| Failed deployment safety | `vercel deploy --prod` with an invalid `vercel.json` | rejected at validation (`rewrites should be array`); production alias unchanged |

## Lessons (these change the runbook)
1. **After an instant rollback Vercel pauses assigning new deployments to the production domain.** Promoting a *preview* deployment only builds another production deployment that is not assigned. To move forward again, **promote an existing Ready production deployment** (27 s). Plan for this: a rollback is followed by a deliberate roll-forward, not by a push.
2. A rollback or promote takes about 20–30 s to become visible; allow 2 minutes before judging, and re-probe rather than trusting the first response.
3. Invalid configuration is rejected before deployment, and a failed build or validation never replaces the live deployment.
4. Production deployments of the throw-away project carry no `x-robots-tag: noindex` (previews do). That project is login-protected, so it is not indexable, but it shows that "noindex on previews" must not be relied on for production-environment deployments.
5. On the Hobby plan Vercel limits rollbacks to the previous production deployment; the real project's plan must be checked (see launch blockers).

## What was NOT rehearsed (cannot be, without a custom domain)
- **Moving `www.quickforma.com` between two projects** (the cutover and rollback mechanism chosen in `CUTOVER-RUNBOOK.md`). The rehearsal proved deployment-level rollback inside one project. Cross-project domain moves need a domain that can be attached to two projects; a disposable subdomain would be needed. Until that is rehearsed, treat the cross-project timing as unknown.
- Behaviour of Google and browsers after a rollback of 301 redirects.
- Rolling back a deployment that was built from Git.
Proposed closure: with explicit approval, attach a disposable subdomain to the throw-away project and a second throw-away project, and repeat the move and the move back.
