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

## Cross-project domain move (Stage 90–100, disposable `*.vercel.app` name, no DNS)
Two throw-away projects (`quickforma-astro-preview` serving the real build, `quickforma-rehearsal-b` serving a trivial page) and the free name `quickforma-rehearsal-qf.vercel.app`.
Mechanism: `vercel domains add <domain> <project> --force` (script: `scripts/dev/rehearse_domain_move.sh`). `vercel alias set` also worked but only pins one deployment ("won't follow future production deployments"), so it is not the cutover mechanism.
| Step | Result |
| --- | --- |
| Assign the domain to project A (real site) | new target visible after **11 s** |
| **Move the domain to project B** (a different project) | visible after **10 s** |
| **Move it back to project A** (the rollback) | visible after **6 s** |
| End state (project API, read-only) | the domain is a verified domain of project A; project B no longer holds it |
First attempt note: a plain `alias set` to a deployment of another project succeeds but leaves the domain pinned, and Vercel prints the `domains add` command as the way to make it follow the project.
Still **not** rehearsed (needs a registered custom domain, so not possible without DNS work): certificate issuance and DNS verification on a real custom domain, apex-to-www redirect behaviour, and Google/browser behaviour after a rollback of 301 redirects.
The two disposable projects, the domain and the earlier deployments are kept; nothing was deleted.
