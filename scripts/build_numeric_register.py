"""Builds the per-tool numeric audit register for the 194 externally dependent tools.
Input: astro/registry/numeric-audit-classes.generated.json. Output: astro/registry/numeric-audit-register.generated.json and astro/NUMERIC-AUDIT-REGISTER.md.
Statuses: corrected_pending_review | relabelled | reviewed_consistent | unverified_source_blocked | unverified_needs_reviewer | unreviewed.
No status here means legally or financially signed off; every tool stays pending_external_review."""
import json, collections

root = '/Users/arslanrehmani/My Code Files/quickforma-main/'
d = json.load(open(root + 'astro/registry/numeric-audit-classes.generated.json'))
rows = [r for r in d['rows'] if r['classes']]

S = {}
def mark(ids, status, finding, note):
    for i in ids:
        S[i] = {'status': status, 'finding': finding, 'note': note}

mark(['payroll-tax-estimator', 'take-home-pay-paycheck-calculator'], 'corrected_pending_review', 1, '2026 brackets, standard deduction and SS base (Rev. Proc. 2025-32, Pub 15)')
mark(['employee-cost-to-employer-calculator'], 'corrected_pending_review', 1, 'SS base 2026; SUTA wage base remains an editable assumption (finding 9)')
mark(['side-hustle-tax-calculator'], 'corrected_pending_review', 2, 'Schedule SE 2026 and Form 8959')
mark(['roth-ira-growth-calculator'], 'corrected_pending_review', 3, 'IR-2025-111; Pub 590-A Worksheet 2-2')
mark(['stock-option-exercise-calculator'], 'corrected_pending_review', 4, 'Rev. Proc. 2025-32; Form 6251 instructions')
mark(['hsa-triple-tax-advantage-calculator'], 'corrected_pending_review', 5, 'Rev. Proc. 2025-19 (read in full)')
mark(['annual-bonus-tax-withholding-calculator'], 'corrected_pending_review', 6, 'Pub 15 (2026): 22%/37%, SS base; Form 8959 instructions')
mark(['ebay-final-value-fee-calculator'], 'corrected_pending_review', 7, 'eBay fees page read 2026-11-21 (undated)')
mark(['sba-7a-loan-calculator'], 'corrected_pending_review', 10, 'SBA fee notices; prime default 7.00% (FRED DPRIME 2026-11-09)')
mark(['gpa-scale-converter'], 'corrected_pending_review', 13, 'registrar pages (4.33 scale)')
mark(['loan-payoff-calculator'], 'corrected_pending_review', None, 'payoff maths corrected on fix/numeric-corrections')
mark(['law-school-gpa-calculator'], 'relabelled', 15, 'mapping matches the LSAC table (LawHub, read 2026-11-21); the word official removed')
mark(['stripe-fee-calculator'], 'reviewed_consistent', 12, "2.9% + 30 cents matches Stripe's pricing page (undated, read 2026-11-21)")
mark(['etsy-fee-calculator'], 'unverified_source_blocked', 8, 'etsy.com/legal/fees blocked (403); secondary sources agree with 6.5%, $0.20, 3% + $0.25 (not a primary source)')
mark(['paypal-fee-calculator', 'amazon-storage-fee-calculator', 'shopify-fee-calculator', 'shopify-pos-fee-calculator', 'walmart-marketplace-fee-calculator', 'poshmark-fee-calculator',
      'kickstarter-indiegogo-fee-calculator', 'tiktok-shop-fee-calculator', 'mercari-seller-fee-calculator', 'etsy-listing-renewal-calculator', 'woocommerce-profit-calculator'],
     'unverified_source_blocked', 12, 'vendor fee page not retrieved (403/blocked) or not yet read; add source URL and as-of date')
mark(['contractor-vs-employee-cost-calculator'], 'unverified_source_blocked', 9, 'SUTA wage base: DOL document blocked; sample state figures only from secondary sources')
mark(['mortgage-loan-calculator', 'mortgage-refinance-break-even-calculator'], 'reviewed_consistent', 11, 'defaults are illustrative examples (Freddie Mac PMMS 7.28% on 2026-11-19 differs from the 6.5% default); not a calculation error')
mark(['grade-point-average-scale-converter'], 'unverified_needs_reviewer', 14, 'heuristic international conversions: needs a credential evaluator')
mark(['gmat-score-calculator'], 'unverified_needs_reviewer', 16, 'estimate of the GMAT Focus total; GMAC not retrieved')
mark(['sat-act-concordance-calculator'], 'unverified_needs_reviewer', 17, 'uses the 2018 concordance; check for newer official tables')
mark(['gpa-calculator', 'honors-ap-ib-gpa-calculator', 'high-school-gpa-calculator', 'college-gpa-calculator', 'cumulative-gpa-calculator', 'quarter-to-semester-gpa-calculator',
      'transfer-credit-gpa-calculator', 'medical-school-gpa-calculator', 'ncaa-core-gpa-calculator', 'graduate-school-gpa-calculator', 'academic-forgiveness-gpa-calculator',
      'stem-major-gpa-calculator', 'business-major-gpa-calculator', 'nursing-school-gpa-calculator'], 'unverified_needs_reviewer', 18, 'weighting conventions are school-specific')
mark(['fmla-leave-hours-calculator', 'overtime-pay-calculator', 'severance-pay-calculator', 'pto-calculator'], 'relabelled', 20, 'federal-only jurisdiction notes added; state rules not modelled')

mark(['car-loan-payment-calculator'], 'corrected_pending_review', None, 'negative trade-in equity now rolled into the amount financed (fix/numeric-corrections 9249310); state trade-in tax credit not modelled')
mark(['dscr-calculator', 'home-equity-line-of-credit-heloc', 'invoice-factoring-calculator', 'amortization-schedule-extra-payments', 'credit-card-minimum-payment-calculator'], 'reviewed_consistent', None, 'formula read: standard definition or annuity maths, no external rule; lender-specific terms are user inputs')
mark(['merchant-cash-advance-calculator'], 'reviewed_consistent', None, 'formula read: simple annualised cost of the factor rate, not a regulated APR; wording should say estimated cost')

register = []
for r in rows:
    e = S.get(r['id'], {'status': 'unreviewed', 'finding': None, 'note': ''})
    register.append({'id': r['id'], 'name': r['name'], 'classes': r['classes'], **e, 'reviewStatus': 'pending_external_review'})
missing = [i for i in S if i not in {r['id'] for r in rows}]
json.dump({'generated': '2026-11-21', 'count': len(register), 'missingIds': missing, 'tools': register}, open(root + 'astro/registry/numeric-audit-register.generated.json', 'w'), indent=1)

counts = collections.Counter(t['status'] for t in register)
by_class = collections.defaultdict(collections.Counter)
for t in register:
    for c in t['classes']:
        by_class[c][t['status']] += 1
md = ['# Numeric audit register: 194 externally dependent tools', '', 'Generated by `scripts/build_numeric_register.py` on 2026-11-21 from `astro/registry/numeric-audit-classes.generated.json`.',
      'No status below means signed off: every tool stays `pending_external_review`. "reviewed_consistent" means my read of the tool and the cited source agree; it is not legal or financial approval.', '',
      '| Status | Tools | Share |', '| --- | --- | --- |']
for k, v in sorted(counts.items(), key=lambda x: -x[1]):
    md.append(f'| {k} | {v} | {v * 100 / len(register):.1f}% |')
resolved = counts['corrected_pending_review'] + counts['relabelled'] + counts['reviewed_consistent']
md += ['', f'Total {len(register)}. Resolved against a source (corrected, relabelled or consistent): {resolved} ({resolved * 100 / len(register):.1f}%). Triaged but unverified (source blocked or needs a reviewer): {counts["unverified_source_blocked"] + counts["unverified_needs_reviewer"]}. Not yet reviewed: {counts["unreviewed"]} ({counts["unreviewed"] * 100 / len(register):.1f}%).', '',
       '## By rule class (a tool can be in several)', '', '| Class | Tools | Corrected / relabelled / consistent | Unverified | Unreviewed |', '| --- | --- | --- | --- | --- |']
for c, cnt in sorted(by_class.items()):
    tot = sum(cnt.values()); ok = cnt['corrected_pending_review'] + cnt['relabelled'] + cnt['reviewed_consistent']; unv = cnt['unverified_source_blocked'] + cnt['unverified_needs_reviewer']
    md.append(f'| {c} | {tot} | {ok} | {unv} | {cnt["unreviewed"]} |')
md += ['', '## Tools with a status other than unreviewed', '', '| Tool | Status | Finding | Note |', '| --- | --- | --- | --- |']
for t in register:
    if t['status'] != 'unreviewed':
        md.append(f"| {t['id']} | {t['status']} | {t['finding'] or ''} | {t['note']} |")
open(root + 'astro/NUMERIC-AUDIT-REGISTER.md', 'w').write('\n'.join(md) + '\n')
print(dict(counts), 'missing ids:', missing)
