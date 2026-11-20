// End-to-end SIMULATION of the Encyclopedia publishing pipeline against local mock servers (Sanity, live site, GitHub API, deploy hook).
// It runs the real scripts/encyclopedia_sync_check.mjs and the real `run:` shell steps of the two workflow files, with a dummy hook URL.
// It cannot prove GitHub-hosted behaviour (scheduling, concurrency queueing): that needs a real run on a test branch (not authorized yet).
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
// @ts-expect-error plain .mjs
import { manifestHash } from '../../astro/lib/encyclopedia/manifest-hash.mjs';
// @ts-expect-error plain .mjs
import { decide, DEFAULTS } from '../../scripts/lib/deploy_guard.mjs';
// @ts-expect-error plain .mjs
import { simulateDay } from '../../scripts/lib/simulate_publishing.mjs';
import yaml from 'js-yaml';

const root = path.resolve(__dirname, '../..');
const ago = (min: number) => new Date(Date.now() - min * 60e3).toISOString();
type Doc = { _id: string; _rev: string; _updatedAt: string };

const state = {
  docs: [] as Doc[], cats: [] as Doc[], liveDocs: [] as Doc[], liveOk: true, liveNewest: null as string | null,
  runs: [] as string[], githubFails: false, sanityFails: false, hookFailures: 0, hookCalls: 0,
};
let server: http.Server; let base = '';

beforeAll(async () => {
  server = http.createServer((req, res) => {
    const u = new URL(req.url!, 'http://x'); const send = (code: number, body: unknown, type = 'application/json') => { res.writeHead(code, { 'content-type': type }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
    if (u.pathname.startsWith('/v2026-01-01/data/query')) {
      if (state.sanityFails) return send(500, { error: 'boom' });
      const q = u.searchParams.get('query') || ''; const p = (k: string) => JSON.parse(u.searchParams.get('$' + k) || 'null');
      if (q.includes('_updatedAt > $since')) { const since = p('since'); return send(200, { result: [...state.docs, ...state.cats].filter((d) => d._updatedAt > since).map((d) => ({ _updatedAt: d._updatedAt })) }); }
      if (q.includes('"eCategory"')) return send(200, { result: state.cats });
      const last = p('last') ?? ''; return send(200, { result: state.docs.filter((d) => d._id > last).sort((a, b) => a._id.localeCompare(b._id)).slice(0, 1000) });
    }
    if (u.pathname === '/live/build-manifest.json') {
      if (!state.liveOk) return send(200, '<!doctype html><html>not json</html>', 'text/html');
      const newest = state.liveNewest ?? state.liveDocs.reduce((m, d) => (d._updatedAt > m ? d._updatedAt : m), '');
      return send(200, { schema: 1, encyclopedia: { hash: manifestHash([...state.liveDocs, ...state.cats]), newestUpdatedAt: newest || null } });
    }
    if (u.pathname.includes('/actions/workflows/') && u.pathname.endsWith('/runs')) { if (state.githubFails) return send(500, {}); return send(200, { workflow_runs: state.runs.map((t) => ({ run_started_at: t })) }); }
    if (u.pathname === '/hook') { state.hookCalls++; if (state.hookCalls <= state.hookFailures) return send(500, { err: 1 }); return send(200, { job: 'ok' }); }
    send(404, {});
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${(server.address() as any).port}`;
});
afterAll(() => server.close());

const settled = (n: number): Doc[] => Array.from({ length: n }, (_, i) => ({ _id: `a${String(i).padStart(3, '0')}`, _rev: 'r1', _updatedAt: ago(500 + i) }));
beforeEach(() => { Object.assign(state, { docs: settled(5), cats: [], liveDocs: settled(5), liveOk: true, liveNewest: null, runs: [], githubFails: false, sanityFails: false, hookFailures: 0, hookCalls: 0 }); });

function runCheck(extraArgs: string[] = []): Promise<{ code: number; out: Record<string, string>; log: string }> {
  const outFile = path.join(os.tmpdir(), `gh-out-${process.pid}-${Math.random().toString(36).slice(2)}`); fs.writeFileSync(outFile, '');
  return new Promise((resolve) => {
    execFile('node', [path.join(root, 'scripts/encyclopedia_sync_check.mjs'), '--github-output', '--live', `${base}/live`, ...extraArgs], {
      env: { ...process.env, SANITY_API_ORIGIN: base, GITHUB_API_URL: base, GITHUB_TOKEN: 'dummy', GITHUB_REPOSITORY: 'o/r', GITHUB_OUTPUT: outFile, SYNC_RETRY_BASE_MS: '1' },
    }, (err, stdout, stderr) => {
      const out: Record<string, string> = {}; for (const l of fs.readFileSync(outFile, 'utf8').split('\n')) { const i = l.indexOf('='); if (i > 0) out[l.slice(0, i)] = l.slice(i + 1); }
      resolve({ code: err ? ((err as any).code ?? 1) : 0, out, log: stdout + stderr });
    });
  });
}

describe('sync check decisions against mock Sanity / live / GitHub', () => {
  it('no change: nothing happens (no duplicate deploys from repeated polls)', async () => { const r = await runCheck(); expect(r.out.action).toBe('skip'); expect(r.out.changed).toBe('false'); });
  it('one settled publish: trigger', async () => { state.docs.push({ _id: 'zNew', _rev: 'r1', _updatedAt: ago(90) }); const r = await runCheck(); expect(r.out).toMatchObject({ changed: 'true', action: 'trigger' }); });
  it('duplicate event prevention: the next poll after a trigger waits (cooldown) while the live site still shows the old state', async () => {
    state.docs.push({ _id: 'zNew', _rev: 'r1', _updatedAt: ago(90) }); state.runs = [ago(14)];
    const r = await runCheck(); expect(r.out.action).toBe('wait'); expect(r.out.reason).toMatch(/cooldown/);
  });
  it('after the cooldown, a still-different live site triggers again (a failed build is retried, not forgotten)', async () => {
    state.docs.push({ _id: 'zNew', _rev: 'r1', _updatedAt: ago(90) }); state.runs = [ago(45)];
    expect((await runCheck()).out.action).toBe('trigger');
  });
  it('burst batching: edits 2 and 3 minutes ago wait; the same burst triggers once the oldest pending edit is older than the max wait', async () => {
    state.docs.push({ _id: 'b1', _rev: 'r1', _updatedAt: ago(3) }, { _id: 'b2', _rev: 'r1', _updatedAt: ago(20) });
    expect((await runCheck()).out.action).toBe('wait');
    state.docs[state.docs.length - 1]._updatedAt = ago(75); // oldest pending now 75 min > 60 min max wait
    expect((await runCheck()).out.action).toBe('trigger');
  });
  it('an unpublish/delete (no timestamp) triggers immediately', async () => { state.docs.pop(); expect((await runCheck()).out.action).toBe('trigger'); });
  it('daily ceiling: 24 triggers in 24 h stops further deploys and raises an alert', async () => {
    state.docs.push({ _id: 'zNew', _rev: 'r1', _updatedAt: ago(90) }); state.runs = Array.from({ length: 24 }, (_, i) => ago(40 + i * 55));
    const r = await runCheck(); expect(r.out.action).toBe('skip'); expect(r.out.alert).toBe('true'); expect(r.out.reason).toMatch(/ceiling/);
  });
  it('unreadable live manifest (site down, first deploy): never triggers, alerts', async () => {
    state.docs.push({ _id: 'zNew', _rev: 'r1', _updatedAt: ago(90) }); state.liveOk = false;
    const r = await runCheck(); expect(r.out.action).toBe('skip'); expect(r.out.alert).toBe('true'); expect(r.out.reason).toMatch(/unreadable/);
  });
  it('GitHub history unavailable: fails safe (no trigger) and alerts', async () => {
    state.docs.push({ _id: 'zNew', _rev: 'r1', _updatedAt: ago(90) }); state.githubFails = true;
    const r = await runCheck(); expect(r.out.action).toBe('skip'); expect(r.out.alert).toBe('true');
  });
  it('Sanity unreachable: the check job FAILS (non-zero exit), which fires the alert step', async () => { state.sanityFails = true; const r = await runCheck(); expect(r.code).not.toBe(0); });
  it('--force triggers without a change but still respects cooldown and ceiling', async () => {
    expect((await runCheck(['--force'])).out.action).toBe('trigger');
    state.runs = [ago(5)]; expect((await runCheck(['--force'])).out.action).toBe('wait');
  });
});

// ---- the real shell steps of the workflows, with a dummy hook ----
const wf = (f: string) => yaml.load(fs.readFileSync(path.join(root, '.github/workflows', f), 'utf8')) as any;
const stepRun = (f: string, nameStart: string): string => { const jobs = Object.values(wf(f).jobs) as any[]; for (const j of jobs) for (const s of j.steps) if (s.name?.startsWith(nameStart)) return String(s.run).replace(/\$\{\{[^}]+\}\}/g, 'test'); throw new Error('step not found ' + nameStart); };
const sh = (script: string, env: Record<string, string>, pathPrefix = ''): Promise<{ code: number; out: string }> => new Promise((resolve) => {
  // GitHub Actions runs `run:` steps with `bash -eo pipefail`; the test does the same
  execFile('bash', ['-eo', 'pipefail', '-c', script], { env: { ...process.env, ...env, PATH: `${pathPrefix}${process.env.PATH}` } }, (err, stdout, stderr) => resolve({ code: err ? ((err as any).code ?? 1) : 0, out: stdout + stderr }));
});

describe('deploy workflow steps (real shell, dummy hook)', () => {
  // the workflow waits 5 s between retries; the test shortens it to 1 s (same flags otherwise)
  const hookScript = () => stepRun('encyclopedia-deploy.yml', 'Call the Vercel deploy hook').replace('--retry-delay 5', '--retry-delay 1');
  it('retries transient hook failures (2 x HTTP 500 then success)', async () => { state.hookFailures = 2; const r = await sh(hookScript(), { HOOK: `${base}/hook` }); expect(r.code).toBe(0); expect(state.hookCalls).toBe(3); });
  it('gives up after 4 retries on a persistent failure (non-zero exit, so the alert step runs)', async () => { state.hookFailures = 99; const r = await sh(hookScript(), { HOOK: `${base}/hook` }); expect(r.code).not.toBe(0); expect(state.hookCalls).toBe(5); }, 30000);
  it('fails clearly when the hook secret is missing', async () => { const r = await sh(hookScript(), { HOOK: '' }); expect(r.code).not.toBe(0); expect(r.out).toMatch(/not set/); });
});

describe('alert step (fake gh): one deduplicated issue', () => {
  const fakeGh = (existing: string) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fakegh-')); const log = path.join(d, 'calls.log');
    fs.writeFileSync(path.join(d, 'gh'), `#!/usr/bin/env bash\necho "$@" >> "${log}"\nif [ "$1 $2" = "issue list" ]; then echo "${existing}"; fi\n`, { mode: 0o755 }); return { d, log }; };
  const env = { GH_TOKEN: 'dummy', GITHUB_REPOSITORY: 'o/r', GITHUB_SERVER_URL: 'https://github.com', GITHUB_RUN_ID: '1', REASON: 'test reason' };
  for (const f of ['encyclopedia-rebuild.yml', 'encyclopedia-deploy.yml']) {
    it(`${f}: creates an issue when none is open`, async () => { const g = fakeGh(''); await sh(stepRun(f, 'Alert'), env, g.d + ':'); const calls = fs.readFileSync(g.log, 'utf8'); expect(calls).toMatch(/issue create/); expect(calls).not.toMatch(/issue comment/); });
    it(`${f}: comments on the open issue instead of creating a duplicate`, async () => { const g = fakeGh('42'); await sh(stepRun(f, 'Alert'), env, g.d + ':'); const calls = fs.readFileSync(g.log, 'utf8'); expect(calls).toMatch(/issue comment 42/); expect(calls).not.toMatch(/issue create/); });
  }
});

describe('workflow configuration (concurrency, activation, permissions)', () => {
  it('both workflows serialise runs and never cancel a running one', () => { for (const f of ['encyclopedia-rebuild.yml', 'encyclopedia-deploy.yml']) { const c = wf(f).concurrency; expect(c.group).toBeTruthy(); expect(c['cancel-in-progress']).toBe(false); } expect(wf('encyclopedia-rebuild.yml').concurrency.group).not.toBe(wf('encyclopedia-deploy.yml').concurrency.group); });
  it('the deploy workflow can only be started by dispatch, and only the poller schedules', () => {
    expect(Object.keys(wf('encyclopedia-deploy.yml').on)).toEqual(['workflow_dispatch']);
    expect(wf('encyclopedia-rebuild.yml').on.schedule[0].cron).toBe('*/15 * * * *');
  });
  it('permissions are minimal and the hook URL is only ever read from a secret', () => {
    expect(wf('encyclopedia-rebuild.yml').permissions).toEqual({ contents: 'read', actions: 'write', issues: 'write' });
    for (const f of ['encyclopedia-rebuild.yml', 'encyclopedia-deploy.yml']) expect(fs.readFileSync(path.join(root, '.github/workflows', f), 'utf8')).not.toMatch(/hooks\.vercel\.com/);
  });
});

describe('simulated publishing day (15-min polls, 5-min builds, defaults 10/60/30/24)', () => {
  const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const spread = (n: number, seed: number) => { const r = rng(seed); return Array.from({ length: n }, () => Math.floor(r() * 24 * 60)).sort((a, b) => a - b); };
  it('5 publishes/day: every one is live within about an hour, with at most 5 deploys', () => { const r = simulateDay(spread(5, 1)); expect(r.deploys).toBeLessThanOrEqual(5); expect(r.maxLatency).toBeLessThanOrEqual(75); });
  it('20 publishes/day: deploys are batched (fewer deploys than publishes) and stay under the ceiling', () => { const r = simulateDay(spread(20, 2)); expect(r.deploys).toBeLessThan(20); expect(r.maxWindow24h).toBeLessThanOrEqual(DEFAULTS.maxPerDay); expect(r.alerts).toBe(0); });
  it('100 publishes/day (10x the plan): the ceiling holds, below the Hobby 100 deployments/day limit', () => { const r = simulateDay(spread(100, 3)); expect(r.maxWindow24h).toBeLessThanOrEqual(DEFAULTS.maxPerDay); expect(r.maxWindow24h).toBeLessThan(100); });
  it('a burst of 15 publishes in 20 minutes becomes one or two deploys, not fifteen', () => { const r = simulateDay(Array.from({ length: 15 }, (_, i) => 600 + i)); expect(r.deploys).toBeLessThanOrEqual(2); });
});
