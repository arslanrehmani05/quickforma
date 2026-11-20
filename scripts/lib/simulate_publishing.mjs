// Simulates a publishing day against the real decision logic (scripts/lib/deploy_guard.mjs): 15-minute polls, fixed build time.
import { decide } from './deploy_guard.mjs';

export function simulateDay(publishTimesMin, buildMin = 5, cfg = {}) {
  let live = -1; const deploys = []; const pending = []; let lastTrigger = null; const latencies = []; let building = null; let alerts = 0;
  const published = []; let nextPub = 0;
  for (let t = 0; t <= 24 * 60 + 240; t += 15) { // 15-minute polls, plus 4 h to drain
    while (nextPub < publishTimesMin.length && publishTimesMin[nextPub] <= t) { published.push(publishTimesMin[nextPub]); pending.push(publishTimesMin[nextPub]); nextPub++; }
    if (building && building.done <= t) { for (const p of building.covers) latencies.push(building.done - p); live = building.done; building = null; }
    const changed = pending.length > 0;
    const newest = changed ? t - Math.max(...pending) : null; const oldest = changed ? t - Math.min(...pending) : null;
    const last = lastTrigger === null ? null : t - lastTrigger; const t24 = deploys.filter((d) => t - d < 24 * 60).length;
    const d = decide({ changed: changed && !building, liveKnown: true, pendingNewestMin: newest, pendingOldestMin: oldest, lastTriggerMin: last, triggers24h: t24 }, cfg);
    if (d.alert) alerts++;
    if (d.action === 'trigger') { deploys.push(t); lastTrigger = t; building = { done: t + buildMin, covers: pending.splice(0, pending.length) }; }
  }
  const maxWindow24h = Math.max(0, ...deploys.map((d) => deploys.filter((x) => x >= d && x < d + 24 * 60).length));
  return { publishes: published.length, deploys: deploys.length, maxWindow24h, maxLatency: Math.max(0, ...latencies), p50: latencies.sort((a, b) => a - b)[Math.floor(latencies.length / 2)] ?? 0, alerts };
}
