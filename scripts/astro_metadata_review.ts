/**
 * Builds astro/METADATA-REVIEW.md: a reviewable report of the proposed metadata overrides (86) and the pages that need manual metadata (15).
 * Read-only: it does not write astro/registry/meta-overrides.json. Needs a build in dist-astro/ (current title/description "as built").
 * Usage: npx vite-node scripts/astro_metadata_review.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { getToolContent } from '../src/engine/content/contentLoader';

const root = process.cwd();
const prop = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/meta-overrides.proposed.generated.json'), 'utf8'));
const proposed: Record<string, { title: string; description: string }> = prop.proposed;
const manual: string[] = prop.needsManual;
const NOW_YEAR = new Date().getFullYear();

const built = (id: string) => {
  const f = path.join(root, 'dist-astro/tools', id, 'index.html'); const h = fs.readFileSync(f, 'utf8');
  const dec = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  return { title: dec(/<title>([^<]*)<\/title>/.exec(h)?.[1] ?? ''), description: dec(/<meta name="description" content="([^"]*)"/.exec(h)?.[1] ?? '') };
};
const words = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !['the', 'and', 'for', 'free', 'with', 'quickforma', 'calculator', 'tool'].includes(w)));
const jaccard = (a: string, b: string) => { const A = words(a), B = words(b); const i = [...A].filter((x) => B.has(x)).length; return A.size + B.size - i ? i / (A.size + B.size - i) : 1; };
const CLAIMS = /\b(best|#1|official|certified|guaranteed|accurate|exact|legal advice|tax advice|always|never wrong|instant(ly)? approved)\b/i;
const esc = (s: string) => s.replace(/\|/g, '\\|');


// DRAFT candidates for the 15 manual cases. They reuse only claims already on the current page text (plus the site-wide "runs in your browser" statement) and are checked against the bounds below.
// For the owner to edit or reject; nothing here is applied.
const DRAFTS: Record<string, { title?: string; description?: string }> = {
  'break-even-calculator': { description: 'Find your break-even point in units and revenue from fixed costs, price and variable cost. Runs in your browser; nothing is uploaded.' },
  'roi-calculator': { description: 'Calculate return on investment as a percentage and as an annualized return. Runs in your browser; nothing is uploaded.' },
  'salary-hourly-converter': { description: 'Convert an annual salary to an hourly rate, or an hourly rate to an annual salary, based on 2,080 hours a year. Runs in your browser.' }, // NOT weekly/monthly: the tool does not show them (numeric verification, Stage 90-100)
  'discount-calculator': { description: 'Calculate sale prices and total savings from percentage discounts. Runs in your browser; nothing is uploaded.' },
  'cpm-ad-cost-calculator': { description: 'Calculate CPM, total advertising budget and required impressions. Runs in your browser; nothing is uploaded.' },
  'customer-ltv-calculator': { description: 'Calculate customer lifetime value (LTV) and average customer worth. Runs in your browser; nothing is uploaded.' },
  'css-glassmorphism-generator': { description: 'Generate CSS box shadow and glassmorphism backdrop styles. Runs in your browser; nothing is uploaded.' },
  'etsy-fee-calculator': { description: 'Calculate total Etsy shop fees and net profit margin per sale. Runs in your browser; check Etsy for its current fee rates.' },
  'fraction-calculator': { title: 'Fraction Calculator: Simplify, Convert & Calculate — QuickForma' },
  'gpa-scale-converter': { description: 'Convert GPAs between 4.0, 4.33 and 5.0 scales, percentages and ECTS grades. Runs in your browser; nothing is uploaded.' },
  'safety-stock-calculator': { description: 'Calculate required safety stock from lead time variability and a target service level such as 95% or 99%. Runs in your browser.' },
  'machine-downtime-cost-calculator': { description: 'Calculate the hourly cost of factory downtime, including lost throughput and idle labor. Runs in your browser; nothing is uploaded.' },
  'cac-payback-calculator': { description: 'Calculate customer acquisition cost across marketing channels and the months needed to recover it. Runs in your browser.' },
  'contractor-agreement-generator': { description: 'Generate a B2B independent contractor agreement with IP assignment, payment terms and non-solicit clauses. A template, not legal advice.' },
  'subcontractor-agreement-generator': { description: 'Generate a subcontractor service agreement covering scope, insurance requirements and indemnification. A template, not legal advice.' },
};
const inB = (t: string | undefined, lo: number, hi: number) => (t === undefined ? '-' : t.length >= lo && t.length <= hi ? `ok (${t.length})` : `OUT (${t.length})`);

const rows = Object.entries(proposed).map(([id, p]) => {
  const cur = built(id); const flags: string[] = [];
  const years = [...(p.title + ' ' + p.description).matchAll(/\b(20\d\d)\b/g)].map((m) => +m[1]).filter((y) => y !== NOW_YEAR);
  if (years.length) flags.push(`stale/other year ${[...new Set(years)].join(',')}`);
  if (CLAIMS.test(p.title + ' ' + p.description)) flags.push('claim wording');
  const sim = jaccard(cur.title, p.title); if (sim < 0.35) flags.push(`title changes a lot (overlap ${sim.toFixed(2)})`);
  return { id, cur, p, flags };
});
const titleCount: Record<string, string[]> = {}; for (const r of rows) (titleCount[r.p.title] ??= []).push(r.id);
for (const r of rows) if (titleCount[r.p.title].length > 1) r.flags.push('duplicate proposed title');
const descCount: Record<string, string[]> = {}; for (const r of rows) (descCount[r.p.description] ??= []).push(r.id);
for (const r of rows) if (descCount[r.p.description].length > 1) r.flags.push('duplicate proposed description');

const overWithBrand = rows.filter((r) => r.p.title.length + ' — QuickForma'.length > 70).length;
const flagged = rows.filter((r) => r.flags.length); const clean = rows.length - flagged.length;
const byFlag: Record<string, number> = {}; for (const r of rows) for (const f of r.flags) { const k = f.replace(/[\d.,]+/g, '#'); byFlag[k] = (byFlag[k] || 0) + 1; }

let md = `# Metadata review: 86 proposed overrides and 15 manual cases (Stage 80–90)\n\nNOTHING IS APPLIED. \`astro/registry/meta-overrides.json\` is still \`{}\`. Generated by \`npx vite-node scripts/astro_metadata_review.ts\` (read-only; "current" = title/description as built into \`dist-astro/\`).\n\n`;
md += `## 1. What the proposals are\nFor each of 101 \`ready-fix-meta\` tools the catalog description (and for one, the title) is outside the 70–160 / 20–70 character bounds. The 86 proposals reuse the tool's own\ncontent-record SEO title and description (\`seo.title\`, \`seo.description\`) when those are in bounds. They were not written for search; they are the record's text.\n\n`;
md += `## 2. Automated checks over the 86\n| Check | Pages |\n| --- | --- |\n${Object.entries(byFlag).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`).join('\n') || '| (none) | 0 |'}\n| **No flag at all** | **${clean}** |\n\n`;
md += `Reading the flags: "stale/other year" means a year other than ${NOW_YEAR} appears in the proposed text (a year in a tax or payroll title goes stale and signals out-of-date numbers); **Global decision, not a per-page flag:** none of the 86 proposed titles contains the brand, while current built titles end with " — QuickForma" and the layout does not append it. Decide once whether to append " — QuickForma" to every applied title (recommended, it keeps consistency and would push **${overWithBrand} of ${rows.length}** titles over the 70-character bound, so those would need shortening); "claim wording" needs a factual-accuracy check before publishing.\n\n`;
md += `## 3. Recommendation\n1. Apply only the **${clean}** unflagged proposals, in a release after cutover, and watch Search Console for a week.\n2. Fix the flagged ones by hand (years, brand suffix, claims) before applying them.\n3. Titles that appear in search results today will change when overrides are applied; keep the old title where it already ranks.\n4. The 15 manual cases (section 5) need written metadata; draft candidates are provided for review.\n\n`;
md += `## 4. All 86 proposals\n| Tool | Current title (as built) | Proposed title | Flags |\n| --- | --- | --- | --- |\n${rows.map((r) => `| ${r.id} | ${esc(r.cur.title)} (${r.cur.title.length}) | ${esc(r.p.title)} (${r.p.title.length}) | ${r.flags.join('; ') || '-'} |`).join('\n')}\n\n`;
md += `### Descriptions\n| Tool | Current description (as built) | Proposed description |\n| --- | --- | --- |\n${rows.map((r) => `| ${r.id} | ${esc(r.cur.description)} (${r.cur.description.length}) | ${esc(r.p.description)} (${r.p.description.length}) |`).join('\n')}\n\n`;
md += `## 5. The 15 pages that need manual metadata\n`;
md += `Why manual: for 13 the record SEO text is missing or out of bounds, and for several the current built description is boilerplate ("Free online X. ... Fast, private, client-side execution.") or contains raw markup (an HTML entity, and LaTeX source such as \`$SS = Z \\times \\sigma_{LT}$\` in safety-stock-calculator). **That raw LaTeX inside a meta description is a content defect independent of this migration.**\n\n**Claim check from numeric verification (Stage 90–100):** the live description of salary-hourly-converter says it converts to "hourly, weekly, and monthly" rates, but the tool only shows hourly and annual figures; the draft below says what the tool does. Other descriptions were not claim-checked against their tools.\n\n`;
md += `| Tool | Current title | Current description | Record title / description lengths |\n| --- | --- | --- | --- |\n${manual.map((id) => { const c = built(id); const s: any = (getToolContent(id) as any)?.seo; return `| ${id} | ${esc(c.title)} (${c.title.length}) | ${esc(c.description)} (${c.description.length}) | ${s?.title?.length ?? 'none'} / ${s?.description?.length ?? 'none'} |`; }).join('\n')}\n\n`;
md += `### Draft candidates (for the owner to edit or reject; bounds checked by code: title 20–70, description 70–160)\n| Tool | Draft title | Title bound | Draft description | Description bound |\n| --- | --- | --- | --- | --- |\n${manual.map((id) => { const d = DRAFTS[id] ?? {}; return `| ${id} | ${esc(d.title ?? '(keep current)')} | ${inB(d.title, 20, 70)} | ${esc(d.description ?? '(keep current)')} | ${inB(d.description, 70, 160)} |`; }).join('\n')}\n`;
const draftFail = manual.filter((id) => { const d = DRAFTS[id]; return !d || (d.title && (d.title.length < 20 || d.title.length > 70)) || (d.description && (d.description.length < 70 || d.description.length > 160)); });
console.log('manual drafts out of bounds or missing:', draftFail);
fs.writeFileSync(path.join(root, 'astro/METADATA-REVIEW.md'), md);
console.log(`proposals ${rows.length}: clean ${clean}, flagged ${flagged.length}`, byFlag, '| manual', manual.length);
