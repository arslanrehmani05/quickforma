# Numeric verification plan (Stage 80–90)

Goal: before a calculator is exposed to search engines, evidence that its numbers are right. "Ready" in the readiness gate means structure and depth only (sections, FAQs, word count).
The records are LLM-generated (status `ready_for_editorial_review`) and the components were written separately. Nothing in this plan has been executed beyond the pilots in section 2.

## 1. Which tools matter most (generated: `npx vite-node scripts/astro_numeric_tiering.ts`)
| Tier | Meaning | Candidates today (61 ready + 101 ready-fix-meta) | All 511 |
| --- | --- | --- | --- |
| **A1** | tax, payroll, loans/mortgage/interest/debt, grades/GPA, pay and severance: real money or academic decisions, often with rules that change yearly | **25** | 55 |
| **A2** | other finance and business-finance ratios (EBITDA, margins, cash flow, working capital, ROI, break-even) | 25 | 136 |
| B | business decision math (marketing metrics, e-commerce fees, operations, inventory) | 39 | 135 |
| C | general math, statistics, science, unit conversion (objectively checkable) | 9 | 98 |
| D | format, text, developer and document tools (no domain numbers) | 64 | 87 |
The 25 A1 candidates: payroll-tax-estimator, mortgage-loan-calculator, salary-hourly-converter, sales-tax-calculator, compound-interest-calculator, loan-payoff-calculator,
pto-calculator, gpa-calculator, final-grade-calculator, gpa-scale-converter, total-compensation-calculator, employee-cost-to-employer-calculator, debt-snowball-avalanche-calculator,
take-home-pay-paycheck-calculator, debt-to-income-dti-ratio-calculator, sba-7a-loan-calculator, bad-debt-allowance-calculator, debt-service-coverage-ratio-real-estate,
mortgage-refinance-break-even-calculator, real-estate-debt-yield-calculator, severance-pay-calculator, overtime-pay-calculator, annual-bonus-tax-withholding-calculator,
hsa-triple-tax-advantage-calculator, side-hustle-tax-calculator. The classification is keyword- and category-based and deterministic; the owner should correct it by hand.

## 2. What was measured already (pilots, read-only)
| Check | Result | What it does and does not prove |
| --- | --- | --- |
| Worked-example arithmetic (`node scripts/astro_worked_example_check.mjs`) | 167 records, 94 with worked-example steps, 347 steps; only 92 steps are plain arithmetic that a script can evaluate; **92 of 92 are internally consistent** | The records do not contain simple arithmetic slips where checkable. It says nothing about the formula being the right one, the other 255 steps (text, formulas), or the component's output |
| Behaviour parity with the legacy site (Stage 70–80) | 0 real differences across 511 tools | Astro preserves today's behaviour; it does not show today's behaviour is correct |
Conclusion: arithmetic copying is not the weak point. The risk is **wrong or outdated formulas and rules**, and **component bugs**, which need independent evidence.

## 3. Method per tier
All tiers: record the result per tool in `astro/registry/numeric-verification.json` (proposed file: `{ id, tier, verifiedBy, date, method, sources, status }`). A tool becomes indexable only with `status: verified`.
| Tier | Required evidence | Independent source | Effort per tool (estimate) |
| --- | --- | --- | --- |
| A1 | (1) 8–12 known-answer cases per tool incl. boundaries (zero, maximum bracket, rounding), each traced to an authoritative source (tax agency tables, lender amortization standards, university grading policy); (2) differential test: the component output equals an independently implemented reference (spreadsheet or a separate script written from the cited source, not from the component); (3) every rule that changes by year or jurisdiction carries an "as of" date shown on the page and an owner and review date in the register; (4) a visible plain-language limitation: informational estimate, not tax, legal or financial advice | cited primary source plus second implementation | 1.5–3 h |
| A2 | 5–8 known-answer cases from a standard textbook or accounting standard definition; differential test against a spreadsheet; formula text on the page matches the formula implemented | textbook/standard definitions | 0.75–1.5 h |
| B | 3–5 known-answer cases; formula matches the vendor or industry definition; fee and rate tools show an "as of" date and a link to the vendor's current fee page | vendor/industry definition | 0.5–1 h |
| C | 3 known-answer cases plus property tests (inverse round trips, unit consistency, symmetry) | any trusted reference (CODATA, NIST) | 0.25–0.5 h |
| D | golden-file tests on fixed inputs; document generators get a template review by a person qualified to judge the document type (legal templates: a lawyer) | specification or reviewer | 0.25–1 h |
Estimated total for the 162 candidates: A1 25 x 2.25 h + A2 25 x 1.1 h + B 39 x 0.75 h + C 9 x 0.4 h + D 64 x 0.5 h, about **150 hours** (range 110–220). This is an estimate; it is dominated by A1 and by the document tools if legal review is required.
For all 511 tools the figure would be roughly three times larger, which is the argument for indexing in waves rather than all at once.

## 4. Automating most of the repetitive work (proposal, not built)
1. **Case files**: `tests/numeric/<tool-id>.cases.json` with `{ inputs: {label: value}, expected: {label: value}, source: "..." }`. One generic runner drives the real component in a browser (the harness in `scripts/dev/browser/` already sets inputs by position and reads output text) and compares numbers with a tolerance stated per case. Adding a case is data, not code.
2. **Record-vs-component test**: each record already has `workedExample.inputs[{label, sampleValue}]` and a stated final result. A runner can type the sample values into the matching labelled inputs and check that the component's output contains the stated result. This turns 94+ records into free regression cases, and catches a record whose example disagrees with its own tool. Matching labels to inputs may need a per-tool mapping where the record label differs from the UI label (how often is not measured).
3. **Reference implementations** for A1 live in `tests/numeric/reference/` and are written from the cited source by a second author (a different person or a fresh session without access to the component's code).
4. **Staleness guard**: a CI check fails if any A1/A2/B tool's "as of" date is older than its review interval (tax and payroll 12 months from the start of the tax year, fees 6 months, others 24 months).

## 5. Rollout order and the effect on indexing
1. The 25 A1 candidates first, because they carry the highest harm if wrong. Until verified they stay `noindex` even though structurally ready. This is the safest reading of "61 ready, pending accuracy": **today none of the 61 has accuracy evidence**.
2. A2 and B next, then C and D. Each wave is a separate release: set `status: verified` for the wave, rebuild with the gate, check in Search Console.
3. The 339 generic and 10 broken pages stay out until they have real content (generic) or a fixed record (broken).
4. Launch can proceed with a smaller indexed set (for example the verified tools plus the 32 games, hubs and Encyclopedia) while verification continues. This matches the technical review's preference for fewer, stronger pages.

## 6. Decisions needed
Who is qualified to sign off A1 (payroll, tax, lending, grading) and is a paid expert reviewer budgeted? Is the launch indexed set "verified only" or "ready, with disclosures"? Which jurisdictions does each tax or payroll tool claim to cover (the tools are US-centred; the metadata says so only in some titles)?
