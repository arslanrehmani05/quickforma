#!/usr/bin/env node
/**
 * READ-ONLY audit of the 511 tools for constants that are tax-year dependent, regulatory, financial, academic or fee related.
 * It never edits a file. It extracts candidates (file, line, tool, matched text, category, what the value means, the period it belongs to) into
 * astro/registry/numeric-audit-candidates.generated.json; the human-reviewed, source-checked findings are in astro/NUMERIC-AUDIT-511.md.
 * Usage: node scripts/audit_constants.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const reg = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/tool-registry.generated.json'), 'utf8')).tools;
const fileToTool = new Map(reg.map((t) => [t.file, t.id]));
const IDS = reg.map((t) => t.id);
// tool id -> catalog category (so a 0.7 inside an electronics or physics tool is not mistaken for a mileage rate)
const catalogText = fs.readFileSync(path.join(root, 'src/data/toolsCatalog.ts'), 'utf8');
const categoryOf = new Map(); { let id = null; for (const ln of catalogText.split('\n')) { const a = /"id": "([a-z0-9-]+)"/.exec(ln); if (a) id = a[1]; const b = /"category": "([a-z0-9-]+)"/.exec(ln); if (b && id) categoryOf.set(id, b[1]); } }
const RELEVANT = new Set(['hr', 'finance', 'real-estate', 'ecommerce', 'marketing', 'operations', 'academic', 'documents', 'productivity']);
const seoConst = new Map(); { const t = fs.readFileSync(path.join(root, 'src/data/sampleToolSeoData.ts'), 'utf8'); for (const m of t.matchAll(/^\s*'([a-z0-9-]+)':\s*([A-Z0-9_]+_SEO),/gm)) seoConst.set(m[2], m[1]); }

// ---- known constants: value -> { cat, meaning, period } (period = the year/period the value belongs to) ----
const NUM = (cat, meaning, period) => ({ cat, meaning, period });
const KNOWN = new Map([
  // Social Security wage base
  [160200, NUM('payroll', 'Social Security wage base', '2023')], [168600, NUM('payroll', 'Social Security wage base', '2024')], [176100, NUM('payroll', 'Social Security wage base', '2025')], [184500, NUM('payroll', 'Social Security wage base', '2026 (current)')], [147000, NUM('payroll', 'Social Security wage base', '2022')],
  // standard deductions
  [12950, NUM('tax', 'standard deduction (single)', '2022')], [13850, NUM('tax', 'standard deduction (single)', '2023')], [14600, NUM('tax', 'standard deduction (single)', '2024')], [15750, NUM('tax', 'standard deduction (single)', '2025')], [16100, NUM('tax', 'standard deduction (single)', '2026 (current)')],
  [27700, NUM('tax', 'standard deduction (married)', '2023')], [29200, NUM('tax', 'standard deduction (married)', '2024')], [31500, NUM('tax', 'standard deduction (married)', '2025')], [32200, NUM('tax', 'standard deduction (married)', '2026 (current)')],
  [20800, NUM('tax', 'standard deduction (head of household)', '2023')], [21900, NUM('tax', 'standard deduction (head of household)', '2024')], [23625, NUM('tax', 'standard deduction (head of household)', '2025')], [24150, NUM('tax', 'standard deduction (head of household)', '2026 (current)')],
  // 2023/2024/2025 single bracket tops
  [11000, NUM('tax', 'single bracket top (10%)', '2023')], [44725, NUM('tax', 'single bracket top (12%)', '2023')], [95375, NUM('tax', 'single bracket top (22%)', '2023')], [11600, NUM('tax', 'single bracket top (10%)', '2024')], [47150, NUM('tax', 'single bracket top (12%)', '2024')], [100525, NUM('tax', 'single bracket top (22%)', '2024')], [191950, NUM('tax', 'single bracket top (24%)', '2024')],
  [11925, NUM('tax', 'single bracket top (10%)', '2025')], [48475, NUM('tax', 'single bracket top (12%)', '2025')], [103350, NUM('tax', 'single bracket top (22%)', '2025')], [12400, NUM('tax', 'single bracket top (10%)', '2026 (current)')], [50400, NUM('tax', 'single bracket top (12%)', '2026 (current)')], [105700, NUM('tax', 'single bracket top (22%)', '2026 (current)')],
  // retirement / HSA / FSA limits
  [22500, NUM('limits', '401(k) employee deferral limit', '2023')], [23000, NUM('limits', '401(k) employee deferral limit', '2024')], [23500, NUM('limits', '401(k) employee deferral limit', '2025')],
  [6500, NUM('limits', 'IRA contribution limit', '2023')], [7000, NUM('limits', 'IRA contribution limit (also FUTA wage base)', '2024/2025')], [7500, NUM('limits', 'IRA contribution limit', '2026 (reported)')],
  [3850, NUM('limits', 'HSA limit self-only', '2023')], [4150, NUM('limits', 'HSA limit self-only', '2024')], [4300, NUM('limits', 'HSA limit self-only', '2025')], [4400, NUM('limits', 'HSA limit self-only', '2026 (reported)')],
  [7750, NUM('limits', 'HSA limit family', '2023')], [8300, NUM('limits', 'HSA limit family', '2024')], [8550, NUM('limits', 'HSA limit family', '2025')], [8750, NUM('limits', 'HSA limit family', '2026 (reported)')],
  [3050, NUM('limits', 'health FSA limit', '2023')], [3200, NUM('limits', 'health FSA limit', '2024')], [3300, NUM('limits', 'health FSA limit', '2025')],
  // lending
  [726200, NUM('lending', 'conforming loan limit (baseline)', '2023')], [766550, NUM('lending', 'conforming loan limit (baseline)', '2024')], [806500, NUM('lending', 'conforming loan limit (baseline)', '2025')], [832750, NUM('lending', 'conforming loan limit (baseline)', '2026 (reported)')],
  // gift / estate
  [17000, NUM('estate', 'annual gift tax exclusion', '2023')], [18000, NUM('estate', 'annual gift tax exclusion', '2024/2025')], [19000, NUM('estate', 'annual gift tax exclusion', '2026')],
  [12920000, NUM('estate', 'estate/gift basic exclusion', '2023')], [13610000, NUM('estate', 'estate/gift basic exclusion', '2024')], [13990000, NUM('estate', 'estate/gift basic exclusion', '2025')], [15000000, NUM('estate', 'estate/gift basic exclusion', '2026')],
  // wage-hour
  [684, NUM('labor', 'FLSA exempt salary threshold per week (2019 rule)', '2019-2024')], [844, NUM('labor', 'FLSA exempt salary threshold per week (vacated 2024 rule)', '2024')], [1128, NUM('labor', 'FLSA exempt salary threshold per week (vacated 2024 rule)', '2025')], [35568, NUM('labor', 'FLSA exempt salary threshold per year (2019 rule)', '2019-2024')], [58656, NUM('labor', 'FLSA exempt salary threshold per year (vacated)', '2024')],
  [168, NUM('labor', 'FLSA highly compensated threshold', '2019')], [107432, NUM('labor', 'FLSA highly compensated threshold', '2024')],
  // mileage (cents per mile as decimals)
  [0.655, NUM('limits', 'IRS business mileage rate', '2023')], [0.67, NUM('limits', 'IRS business mileage rate', '2024')], [0.70, NUM('limits', 'IRS business mileage rate', '2025')], [0.725, NUM('limits', 'IRS business mileage rate', '2026 (reported)')],
  // SBA / payroll rate constants (period-agnostic reference)
  [0.9235, NUM('payroll', 'Schedule SE earnings factor (stable)', 'stable')], [0.153, NUM('payroll', 'combined FICA/SE rate (stable)', 'stable')], [0.0765, NUM('payroll', 'employee FICA rate (stable)', 'stable')],
  [10000, NUM('payroll', 'SUTA wage base assumption (varies by state)', 'state-specific')],
  // dollar thresholds with legal meaning
  [100000, NUM('tax', 'common threshold (could be a tax-code threshold)', 'review')], [250000, NUM('tax', 'Additional Medicare / MFJ threshold', 'stable')], [200000, NUM('tax', 'Additional Medicare threshold', 'stable')], [1000000, NUM('tax', 'supplemental wage withholding 37% threshold', 'stable')], [500000, NUM('tax', 'section 121 / common threshold', 'review')],
]);
const STABLE_OK = new Set(['stable']);
// numbers that are too common to be useful alone: only flag when a tax/finance keyword is on the same line
const NEEDS_CONTEXT = new Set([7000, 10000, 100000, 500000, 1000000, 168, 684, 844, 17000, 18000, 19000, 22500, 23000, 23500]);
const CONTEXT = /(tax|wage|limit|deduct|bracket|fica|medicare|social security|401|ira|hsa|fsa|mileage|loan|conforming|gift|estate|exempt|overtime|futa|suta|payroll|irs|contribution|cap|threshold|withhold)/i;

const YEAR = /\b(20(?:19|2[0-6]))\b/g;
const SCALES = /(['"](A\+|A-|B\+|B-|C\+|C-|D\+|D-)['"]\s*:\s*[0-9.]+|4\.33|4\.3\b|5\.0 scale|weighted|honors|ECTS|percentage grade|grade point)/i;
const RATES = /(prime rate|federal funds|apr\b|interest rate|mortgage rate|discount rate|inflation)/i;

const walk = (d, o = []) => { if (!fs.existsSync(d)) return o; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.(tsx?|json)$/.test(e.name) && !/\.test\./.test(e.name)) o.push(p); } return o; };
const targets = [...walk(path.join(root, 'src/components/tools')), ...walk(path.join(root, 'src/utils')), path.join(root, 'src/data/toolsCatalog.ts'), path.join(root, 'src/data/sampleToolSeoData.ts'), ...walk(path.join(root, 'content/tools'))];

const toolFor = (file, line) => {
  const rel = path.relative(root, file);
  if (fileToTool.has(rel)) return fileToTool.get(rel);
  const m = /content\/tools\/[^/]+\/([a-z0-9-]+)\.json$/.exec(rel); if (m) return m[1];
  // utils and shared files: map by name to the tool component that imports them
  return null;
};
// util -> tools that import it
const utilUsers = new Map();
for (const t of reg) { const src = fs.readFileSync(path.join(root, t.file), 'utf8'); for (const m of src.matchAll(/from ['"]\.\.\/\.\.\/utils\/([^'"]+)['"]/g)) { const k = 'src/utils/' + m[1] + '.ts'; (utilUsers.get(k) ?? utilUsers.set(k, []).get(k)).push(t.id); } }

const out = [];
const add = (o) => out.push(o);
for (const f of targets) {
  const rel = path.relative(root, f); const text = fs.readFileSync(f, 'utf8'); const lines = text.split('\n');
  const isCatalog = /toolsCatalog\.ts$/.test(rel); const isSeo = /sampleToolSeoData\.ts$/.test(rel); const isRecord = /^content\//.test(rel);
  let currentId = null;
  lines.forEach((ln, i) => {
    if (isCatalog) { const m = /"id": "([a-z0-9-]+)"/.exec(ln); if (m) currentId = m[1]; }
    if (isSeo) { const m = /^(?:export )?const ([A-Z0-9_]+_SEO)\b/.exec(ln); if (m) currentId = seoConst.get(m[1]) ?? null; }
    const tool = toolFor(f, i) || ((isCatalog || isSeo) ? currentId : null);
    const users = utilUsers.get(rel);
    const ids = (tool ? [tool] : users || []).filter((id) => { const c = categoryOf.get(id); return !c || RELEVANT.has(c); });
    if (!ids.length) return;
    // 1. numeric constants
    for (const m of ln.matchAll(/(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+\.\d+|\d+)(?![\w])/g)) {
      const n = Number(m[1].replace(/,/g, '')); const k = KNOWN.get(n); if (!k) continue;
      if (!CONTEXT.test(ln)) continue;
      if (isRecord && !/(\$|limit|cap|wage|threshold|rate)/i.test(ln)) continue;
      add({ kind: 'constant', file: rel, line: i + 1, tools: ids, text: ln.trim().slice(0, 160), value: n, category: k.cat, meaning: k.meaning, period: k.period });
    }
    // 2. year mentions (tax-year-like)
    if (!/copyright|©|Date\(|new Date|toISOString|lastUpdated|publishedAt|datePublished|generatedAt|createdAt|updatedAt/i.test(ln)) {
      for (const m of ln.matchAll(YEAR)) { const y = +m[1]; if (y >= 2026) continue; if (!/(tax|rate|limit|wage|bracket|deduct|irs|rev\.? proc|fica|rule|law|act|standard|fee|schedule|year|fiscal|fy|mileage|contribution|premium|threshold)/i.test(ln)) continue; add({ kind: 'year', file: rel, line: i + 1, tools: ids, text: ln.trim().slice(0, 160), value: y, category: 'year-in-text', meaning: `mentions ${y}`, period: String(y) }); }
    }
    // 3. grading scales
    if (SCALES.test(ln) && /(gpa|grade|scale|honors|weight)/i.test(ln) && !isSeo) add({ kind: 'scale', file: rel, line: i + 1, tools: ids, text: ln.trim().slice(0, 160), value: null, category: 'academic', meaning: 'grading scale / grade points', period: 'institution-specific' });
    // 4. rate defaults
    if (RATES.test(ln) && /useState<number>\(\s*\d/.test(ln)) add({ kind: 'rate-default', file: rel, line: i + 1, tools: ids, text: ln.trim().slice(0, 160), value: null, category: 'rates', meaning: 'default rate input (may reflect a past market)', period: 'market-dependent' });
  });
}
fs.writeFileSync(path.join(root, 'astro/registry/numeric-audit-candidates.generated.json'), JSON.stringify({ note: 'Machine-extracted candidates, not findings. See astro/NUMERIC-AUDIT-511.md for the reviewed report.', scannedFiles: targets.length, toolsInRegistry: IDS.length, candidates: out }, null, 0));
const by = (f) => out.reduce((m, o) => ((m[f(o)] = (m[f(o)] || 0) + 1), m), {});
console.log('files scanned:', targets.length, '| candidates:', out.length);
console.log('by kind:', JSON.stringify(by((o) => o.kind)));
console.log('by category:', JSON.stringify(by((o) => o.category)));
console.log('distinct tools touched:', new Set(out.flatMap((o) => o.tools)).size);
