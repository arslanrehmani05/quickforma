// Decision logic of the Encyclopedia publishing pipeline (batching, cooldown, daily ceiling, fail-safe).
import { describe, it, expect } from 'vitest';
// @ts-expect-error plain .mjs module shared with the workflow
import { decide, triggerHistory, DEFAULTS } from '../../scripts/lib/deploy_guard.mjs';

const base = { changed: true, liveKnown: true, pendingNewestMin: 45, pendingOldestMin: 50, lastTriggerMin: null, triggers24h: 0 };

describe('deploy guard', () => {
  it('does nothing when nothing changed', () => expect(decide({ ...base, changed: false }).action).toBe('skip'));
  it('never triggers when the live manifest is unreadable (site outage / first deploy), and raises an alert', () => {
    const d = decide({ ...base, liveKnown: false });
    expect(d.action).toBe('skip'); expect(d.alert).toBe(true);
  });
  it('triggers on a settled change', () => expect(decide(base).action).toBe('trigger'));
  it('batches a burst: waits while the newest change is inside the quiet window', () => expect(decide({ ...base, pendingNewestMin: 3, pendingOldestMin: 20 }).action).toBe('wait'));
  it('does not starve: triggers anyway once the oldest pending change exceeds the max wait', () => expect(decide({ ...base, pendingNewestMin: 3, pendingOldestMin: DEFAULTS.maxWaitMin + 1 }).action).toBe('trigger'));
  it('deletions/unpublishes (no timestamp) trigger immediately', () => expect(decide({ ...base, pendingNewestMin: null, pendingOldestMin: null }).action).toBe('trigger'));
  it('cooldown prevents build loops when a build is slow or failing', () => expect(decide({ ...base, lastTriggerMin: 15 }).action).toBe('wait'));
  it('retries after the cooldown if the previous build did not fix the difference', () => expect(decide({ ...base, lastTriggerMin: 45 }).action).toBe('trigger'));
  it('daily ceiling stops triggers and alerts, even when forced', () => {
    for (const force of [false, true]) { const d = decide({ ...base, triggers24h: DEFAULTS.maxPerDay, force }); expect(d.action).toBe('skip'); expect(d.alert).toBe(true); }
  });
  it('force bypasses the quiet window and unchanged state but still respects cooldown', () => {
    expect(decide({ ...base, changed: false, force: true }).action).toBe('trigger');
    expect(decide({ ...base, force: true, pendingNewestMin: 1 }).action).toBe('trigger');
    expect(decide({ ...base, force: true, lastTriggerMin: 5 }).action).toBe('wait');
  });
  it('a worst-case day of 20+ publishes stays far below the Hobby 100/day and the default 24/day ceiling', () => {
    // 15-minute polls, 10-minute quiet window, 30-minute cooldown: at most 48 triggers/day by construction, ceiling caps at 24
    expect(Math.floor(24 * 60 / DEFAULTS.cooldownMin)).toBe(48);
    expect(DEFAULTS.maxPerDay).toBeLessThan(100);
  });
  it('counts triggers from the deploy workflow run list', async () => {
    const now = Date.parse('2026-11-20T12:00:00Z');
    const h = await triggerHistory(async () => ({ workflow_runs: [{ run_started_at: '2026-11-20T11:30:00Z' }, { run_started_at: '2026-11-20T08:00:00Z' }] }), 'o/r', 'encyclopedia-deploy.yml', now);
    expect(h.triggers24h).toBe(2); expect(Math.round(h.lastTriggerMin)).toBe(30);
    expect((await triggerHistory(async () => ({ workflow_runs: [] }), 'o/r', 'x.yml', now))).toEqual({ triggers24h: 0, lastTriggerMin: null });
  });
});
