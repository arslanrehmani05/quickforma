/**
 * READ-ONLY. Classifies every one of the 511 tools by the external rule or schedule it depends on (from id, name, description and keywords),
 * and extracts the numeric literals of the tools that have such a dependency. Writes astro/registry/numeric-audit-classes.generated.json.
 * Usage: npx vite-node scripts/audit_regulatory_classes.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { TOOLS_CATALOG } from '../src/data/toolsCatalog';

const root = process.cwd();
const reg = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/tool-registry.generated.json'), 'utf8')).tools as { id: string; file: string }[];
const fileOf = new Map(reg.map((t) => [t.id, t.file]));

// class -> regex over "id name description keywords". Order matters: the first matching class with the highest priority is the primary one; all matches are kept.
const CLASSES: [string, string, RegExp][] = [
  ['P1 payroll and income tax', 'tax-year dependent (brackets, deductions, wage bases, rates)', /\b(tax|payroll|paycheck|withholding|fica|medicare|social-security|take-home|w-?2|1099|self-employ|bonus|severance|overtime|pto|futa|suta|unemployment|1040|schedule-c|sales-tax|vat|gst|excise|capital-gains|depreciation|section-179|macrs|hsa|fsa|401k|403b|ira\b|roth|retire|pension|rmd|annuity|social-security-benefit)/i],
  ['P2 lending and mortgage', 'lending rules, thresholds, fee schedules', /\b(mortgage|loan|sba|fha|va-loan|conforming|dti|debt-to-income|refinance|heloc|apr|amortiz|credit-card|student-loan|auto-loan|escrow|pmi|closing-cost|dscr|debt-yield|ltv|lender|underwrit)/i],
  ['P3 academic grading', 'grading scales and conversion tables', /\b(gpa|grade|sat|act\b|gre|gmat|lsat|mcat|ged|toefl|ielts|ects|credit-hour|semester|quarter-to|transcript|class-rank|exam-score|concordance|weighted)/i],
  ['P4 wage-hour and labor rules', 'FLSA / minimum wage / leave rules', /\b(minimum-wage|flsa|exempt|overtime|hourly|wage|pto|leave|fmla|cobra|severance|labor|employee-cost|cost-to-employer|payout)/i],
  ['P5 platform and marketplace fees', 'vendor fee schedules that change (not government rules)', /\b(amazon|fba|etsy|ebay|shopify|stripe|paypal|walmart|woocommerce|marketplace|referral-fee|final-value|storage-fee|chargeback|app-store|google-play|affiliate|commission|payment-processing|interchange)/i],
  ['P6 shipping, customs and trade', 'carrier surcharges, duties, dimensional rules', /\b(shipping|freight|customs|duty|tariff|incoterm|dimensional|dim-weight|cbm|container|logistics|bill-of-lading|cross-border|currency|exchange)/i],
  ['P7 real estate and housing', 'property tax / transfer / depreciation conventions', /\b(real-estate|rental|rent-|landlord|cap-rate|noi|property|flip|brrrr|1031|equity|net-sheet|escrow|hoa|seller|buyer)/i],
  ['P8 estate, gift and insurance', 'exclusions and actuarial tables', /\b(estate|gift|insurance|life-insurance|premium|annuity|beneficiar|probate|trust)/i],
  ['P9 health and safety formulas', 'standards-based limits (NIOSH, OSHA, nutrition)', /\b(niosh|osha|bmi|calorie|macro|dosage|heart-rate|body-fat|ergonomic|lifting|noise|exposure)/i],
  ['P10 financial benchmarks', 'market-dependent defaults (rates, inflation)', /\b(inflation|interest|savings|compound|cagr|fire|retirement|investment|dividend|npv|irr|wacc|discount-rate|purchasing-power|cost-of-living)/i],
];
const rows: any[] = [];
for (const t of TOOLS_CATALOG as any[]) {
  const text = `${t.id} ${t.name} ${t.description} ${(t.keywords || []).join(' ')}`.toLowerCase();
  const matched = CLASSES.filter(([, , re]) => re.test(text)).map(([n]) => n);
  const file = fileOf.get(t.id); let literals: string[] = [];
  if (file && matched.length) {
    const src = fs.readFileSync(path.join(root, file), 'utf8');
    const set = new Set<string>();
    for (const ln of src.split('\n')) { if (/^\s*(import|\/\/\s*$)/.test(ln)) continue; for (const m of ln.matchAll(/(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+\.\d+|\d{3,})(?![\w])/g)) { const n = Number(m[1].replace(/,/g, '')); if (n >= 100 && !/className|viewBox|stroke|width|height|duration|px|rem|setTimeout|toFixed|maximumFractionDigits|toLocale/.test(ln)) set.add(m[1]); if (/0\.\d+/.test(m[1]) && /(rate|tax|fee|percent|\*)/i.test(ln)) set.add(m[1]); } }
    literals = [...set].slice(0, 12);
  }
  rows.push({ id: t.id, name: t.name, category: t.category, classes: matched, literals, file: file ?? null });
}
const counts: Record<string, number> = {}; for (const r of rows) for (const c of r.classes) counts[c] = (counts[c] || 0) + 1;
const none = rows.filter((r) => !r.classes.length).length;
fs.writeFileSync(path.join(root, 'astro/registry/numeric-audit-classes.generated.json'), JSON.stringify({ note: 'Rule-based classification of all tools by external-rule dependency; a tool may match several classes. Not a finding.', tools: rows.length, withoutDependency: none, counts, rows }, null, 0));
console.log('tools:', rows.length, '| with at least one external-rule class:', rows.length - none, '| no dependency:', none);
for (const [k, v] of Object.entries(counts)) console.log(String(v).padStart(4), k);
