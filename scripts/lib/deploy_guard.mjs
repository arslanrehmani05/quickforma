// Pure decision logic for the Encyclopedia publishing pipeline: WHEN to trigger a rebuild. No network, fully unit-tested
// (tests/astro/deployGuard.test.ts). Protects the Vercel deployment quota and prevents build loops, while batching bursts of publishing.
//
//   changed          the Sanity manifest hash differs from the live site's
//   liveKnown        false when the live manifest could not be read (outage): NEVER trigger on unknown state
//   pendingNewestMin age in minutes of the newest changed document (null: change has no timestamp, e.g. an unpublish/delete)
//   pendingOldestMin age in minutes of the oldest document changed since the live build (null: unknown)
//   lastTriggerMin   minutes since the last successful deploy trigger (null: none in the last 24 h)
//   triggers24h      number of deploy triggers in the last 24 h
export const DEFAULTS = { quietMin: 10, maxWaitMin: 60, cooldownMin: 30, maxPerDay: 24 };

export function decide(input, cfg = {}) {
  const c = { ...DEFAULTS, ...cfg };
  const { changed, liveKnown, pendingNewestMin = null, pendingOldestMin = null, lastTriggerMin = null, triggers24h = 0, force = false } = input;
  if (!liveKnown && !force) return { action: 'skip', alert: true, reason: 'live manifest unreadable: not triggering on unknown state (site may be down)' };
  if (!changed && !force) return { action: 'skip', alert: false, reason: 'no change' };
  if (triggers24h >= c.maxPerDay) return { action: 'skip', alert: true, reason: `daily ceiling reached (${triggers24h}/${c.maxPerDay} triggers in 24 h)` };
  if (lastTriggerMin !== null && lastTriggerMin < c.cooldownMin) return { action: 'wait', alert: false, reason: `cooldown: last trigger ${Math.round(lastTriggerMin)} min ago (< ${c.cooldownMin}); an earlier build may still be running or failing` };
  if (!force && pendingNewestMin !== null && pendingNewestMin < c.quietMin && !(pendingOldestMin !== null && pendingOldestMin >= c.maxWaitMin)) return { action: 'wait', alert: false, reason: `batching: newest change ${Math.round(pendingNewestMin)} min old (< ${c.quietMin} quiet window); waiting for the publishing burst to finish` };
  return { action: 'trigger', alert: false, reason: force ? 'forced' : 'change detected and quiet window / cooldown / ceiling all satisfied' };
}

/** Count deploy triggers from the runs of the deploy workflow in the last 24 h. `fetchJson(path)` is injected (GitHub REST). */
export async function triggerHistory(fetchJson, repo, workflowFile, now = Date.now()) {
  const since = new Date(now - 24 * 3600e3).toISOString();
  const j = await fetchJson(`/repos/${repo}/actions/workflows/${workflowFile}/runs?created=%3E%3D${encodeURIComponent(since)}&per_page=100&status=success`);
  const runs = (j.workflow_runs || []).map((r) => Date.parse(r.run_started_at || r.created_at)).filter(Number.isFinite).sort((a, b) => b - a);
  return { triggers24h: runs.length, lastTriggerMin: runs.length ? (now - runs[0]) / 60e3 : null };
}
