#!/usr/bin/env node
/**
 * Synthetic Encyclopedia generator for tests and scale benchmarks (no network, deterministic).
 *   node scripts/dev/encyclopedia_fixture.mjs --count 5000 --out /tmp/qf-enc-5k [--bad] [--seed 1] [--kb 62]
 * Writes <out>/manifest.json and <out>/docs/<_id>.json ({ _rev, doc }) in the shape ENCYCLOPEDIA_SOURCE="fixture:<out>" reads.
 * Document size defaults to the live average (about 62 KB of JSON: ~177 Portable Text blocks and ~23 FAQs).
 * --bad adds 9 test documents (malformed ones plus one valid redirect) (missing title, invalid/reserved/duplicate slugs, broken blocks...)
 * to exercise validation.
 */
import fs from 'node:fs';
import path from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : d; };
const COUNT = +arg('count', 100), OUT = arg('out'), SEED = +arg('seed', 1), KB = +arg('kb', 62), BAD = process.argv.includes('--bad');
if (!OUT) { console.error('--out <dir> is required'); process.exit(1); }
let s = SEED >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const WORDS = 'margin revenue cost inventory forecast ledger asset liability equity yield ratio variance contract clause audit budget cash flow capital depreciation amortization liquidity leverage coverage turnover benchmark baseline throughput capacity quality control supply demand pricing discount tax compliance policy workflow metric target growth retention churn conversion funnel acquisition lifetime value'.split(' ');
const sentence = (n) => Array.from({ length: n }, () => pick(WORDS)).join(' ');
const CATS = [['economics', 'Economics'], ['business-management', 'Business & Management'], ['finance-investing', 'Finance & Investing'], ['technology-digital', 'Technology & Digital'], ['tax-compliance', 'Tax & Compliance'], ['legal-contracts', 'Legal & Contracts'], ['ai-engineering', 'AI Engineering'], ['time-productivity', 'Time & Productivity'], ['career-work-freelancing', 'Career, Work & Freelancing'], ['science-engineering', 'Science & Engineering'], ['conversions-measurement', 'Conversions & Measurement'], ['data-science-and-analytics', 'Data Science & Analytics'], ['education-academic', 'Education & Academic'], ['operations-supply-chain', 'Operations & Supply Chain'], ['ai-literacy', 'AI Literacy'], ['retail-ecommerce', 'Retail & Ecommerce'], ['accounting-bookkeeping', 'Accounting & Bookkeeping'], ['mathematics-stem', 'Mathematics & STEM'], ['personal-finance', 'Personal Finance'], ['statistics-data', 'Statistics & Data'], ['marketing-sales', 'Marketing & Sales']];
const TOOLS = ['roi-calculator', 'break-even-calculator', 'payroll-tax-estimator', 'sales-tax-calculator', 'markup-margin-calculator', 'compound-interest-calculator', 'loan-payoff-calculator', 'discount-calculator'];
const categories = CATS.map(([slug, name], i) => ({ _id: `cat-${slug}`, _rev: 'c1', slug, name, description: `Concepts about ${name.toLowerCase()}.`, displayOrder: i }));
const key = () => Math.floor(rnd() * 1e9).toString(36);
const block = (style, text, list) => ({ _type: 'block', _key: key(), style, ...(list ? { listItem: list, level: 1 } : {}), markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] });
const section = (bytes) => { const out = []; let size = 0; while (size < bytes) { const b = rnd() < 0.15 ? block('h3', sentence(4)) : rnd() < 0.3 ? block('normal', sentence(30), 'bullet') : block('normal', sentence(40)); out.push(b); size += JSON.stringify(b).length; } return out; };
const KEYS = ['simpleExplanation', 'howItWorks', 'formulaMethod', 'workedExample', 'interpretation', 'realWorldApplications', 'commonMistakes'];

fs.mkdirSync(path.join(OUT, 'docs'), { recursive: true });
const manifest = []; const made = [];
const write = (doc) => { const rev = 'r' + ((doc._id.length * 7) % 97); fs.writeFileSync(path.join(OUT, 'docs', `${doc._id}.json`), JSON.stringify({ _rev: rev, doc: { ...doc, _rev: rev } })); manifest.push({ _id: doc._id, _rev: rev }); };

for (let i = 0; i < COUNT; i++) {
  const title = `${pick(WORDS)} ${pick(WORDS)} concept ${i}`.replace(/^./, (c) => c.toUpperCase());
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const cats = [pick(CATS), ...(rnd() < 0.4 ? [pick(CATS)] : [])].filter((c, j, a) => a.findIndex((x) => x[0] === c[0]) === j);
  const per = Math.floor((KB * 1024 * 0.8) / KEYS.length);
  const doc = {
    _id: `doc-${String(i).padStart(6, '0')}`, _updatedAt: new Date(Date.UTC(2026, 0, 1) + i * 3600e3).toISOString().replace('.000Z', 'Z'),
    title, slug, shortDefinition: `${title} is ${sentence(28)}.`,
    previousSlugs: rnd() < 0.03 ? [`old-${slug}`] : undefined,
    category: null, categories: cats.map(([s2, n]) => ({ name: n, slug: s2 })), synonyms: rnd() < 0.5 ? [sentence(2), sentence(2)] : [],
    relatedTools: rnd() < 0.3 ? [pick(TOOLS)] : [],
    relatedConcepts: made.length > 5 && rnd() < 0.7 ? Array.from({ length: 3 }, () => pick(made)).map((m) => ({ _id: m._id, title: m.title, slug: m.slug, shortDefinition: m.shortDefinition })) : [],
    faqs: Array.from({ length: 5 + Math.floor(rnd() * 36) }, () => ({ question: `What is ${sentence(5)}?`, answer: sentence(60) + '.' })),
    seoTitle: `${title}: Definition, Formula & Examples | QuickForma`, metaDescription: `${sentence(24)}.`,
  };
  for (const k of KEYS) doc[k] = section(per);
  write(doc); made.push({ _id: doc._id, title, slug, shortDefinition: doc.shortDefinition });
}

if (BAD) {
  const bad = [
    { _id: 'bad-no-title', slug: 'bad-no-title', shortDefinition: 'x' },
    { _id: 'bad-slug-chars', title: 'Bad Slug', slug: 'Bad Slug!', shortDefinition: 'x' },
    { _id: 'bad-reserved', title: 'Category', slug: 'category', shortDefinition: 'x' },
    { _id: 'bad-no-def', title: 'No def', slug: 'no-def' },
    { _id: 'bad-dup-a', title: 'Dup', slug: made[0].slug, shortDefinition: 'duplicate of doc-000000', _updatedAt: '2000-01-01T00:00:00Z' },
    { _id: 'fix-blocks', title: 'Fix blocks', slug: 'fix-blocks', shortDefinition: 'has broken blocks', simpleExplanation: [{ nope: 1 }, null, block('normal', 'ok')], faqs: [{ question: 'only q' }, { question: 'q', answer: 'a' }], relatedConcepts: [null, { _id: 'x' }], categories: [null], previousSlugs: ['fix-blocks', 'Bad Slug', 'category'] },
    { _id: 'prev-shadow', title: 'Shadow', slug: 'shadow', shortDefinition: 'previous slug equals a live slug', previousSlugs: [made[1].slug], simpleExplanation: [block('normal', 'text')] },
    { _id: 'thin', title: 'Thin article', slug: 'thin-article', shortDefinition: 'definition only, no body' },
    { _id: 'prev-ok', title: 'Renamed concept', slug: 'renamed-concept', shortDefinition: 'valid article with a valid previous slug', previousSlugs: ['legacy-old-name'], simpleExplanation: [block('normal', 'text')] },
  ];
  for (const d of bad) write({ _updatedAt: '2026-02-01T00:00:00Z', ...d });
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ categories, entries: manifest }));
console.log(`fixture: ${fs.readdirSync(path.join(OUT, 'docs')).length} documents (${COUNT} valid${BAD ? ' + 9 test documents (7 malformed, 1 valid redirect, 1 thin)' : ''}) in ${OUT}`);
