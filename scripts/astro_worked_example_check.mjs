/**
 * Arithmetic self-consistency of worked examples in the content records (read-only; no component is run).
 * For every record with workedExample.steps[]{calculation,result}: evaluate the calculation if it is plain arithmetic and compare it
 * with ANY number in the stated result (results are often sums or have labels). Percent, unit and rounding conventions are handled leniently, so a "mismatch" is a
 * CANDIDATE error for a human to review, not proof. Usage: node scripts/astro_worked_example_check.mjs [--json out.json]
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (e.name.endsWith('.json')) o.push(p); } return o; };
const files = walk(path.join(root, 'content/tools'));

const clean = (s) => String(s).replace(/[$€£]/g, '').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/[×x*·]/g, '*').replace(/[÷]/g, '/').replace(/[−–—]/g, '-').replace(/\s+/g, ' ');
function evalArith(expr) {
  let e = clean(expr).trim();
  e = e.replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)');              // 20% -> (20/100)
  e = e.replace(/\^/g, '**');
  if (!/^[\d\s.+\-*/()]+$/.test(e.replace(/\*\*/g, '*'))) return null; // anything but plain arithmetic: skip
  if (!/\d\s*[-+*/]\s*[\d(]|\*\*/.test(e) ) return null;            // need at least one operator
  try { const v = Function(`"use strict"; return (${e})`)(); return Number.isFinite(v) ? v : null; } catch { return null; }
}
const allNumbers = (s) => [...String(s).replace(/[$€£]/g, '').matchAll(/-?\d[\d,]*(?:\.\d+)?/g)].map((m) => parseFloat(m[0].replace(/,/g, '')));
const close = (a, b) => Math.abs(a - b) <= Math.max(0.011, Math.abs(b) * 0.006);

const out = { records: 0, withSteps: 0, steps: 0, evaluable: 0, consistent: 0, mismatches: [] };
for (const f of files) {
  let c; try { c = JSON.parse(fs.readFileSync(f, 'utf8')).content; } catch { continue; }
  if (!c) continue; out.records++;
  const steps = c.workedExample?.steps; if (!Array.isArray(steps) || !steps.length) continue; out.withSteps++;
  for (const s of steps) {
    out.steps++;
    const v = evalArith(s.calculation ?? ''); const rs = allNumbers(s.result ?? ''); if (v === null || !rs.length) continue;
    out.evaluable++;
    // accept the displayed result equal to the value, or the value as a percentage (x100) or a fraction (/100)
    if (rs.some((r) => close(v, r) || close(v * 100, r) || close(v / 100, r))) out.consistent++;
    else out.mismatches.push({ id: c.id, step: s.stepIndex, calculation: s.calculation, computed: +v.toFixed(4), stated: String(s.result).slice(0, 60) });
  }
}
const byTool = {}; for (const m of out.mismatches) byTool[m.id] = (byTool[m.id] || 0) + 1;
const summary = { records: out.records, recordsWithSteps: out.withSteps, steps: out.steps, evaluableSteps: out.evaluable, consistent: out.consistent, candidateMismatches: out.mismatches.length, toolsWithMismatch: Object.keys(byTool).length };
console.log(summary);
const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify({ summary, mismatches: out.mismatches }, null, 1));
for (const m of out.mismatches.slice(0, 12)) console.log(' ', m.id, '#' + m.step, m.calculation, '=>', m.computed, '| stated:', m.stated);
