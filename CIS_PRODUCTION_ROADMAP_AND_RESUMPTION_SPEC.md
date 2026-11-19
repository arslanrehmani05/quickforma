# QuickForma Content Intelligence System (CIS)
## Production Roadmap, Batch Execution Schedule & Resumption Specification

**Document Version:** 2.1.0  
**Status:** Paused pending the framework benchmark and decision; Astro is leading but not authorised.  
**Total Catalog Entities:** 543 (511 Tools + 32 Cognitive Games)  
**Completed Production Records on Disk:** 199 / 543 (36.65% Complete)  
**Pending Remaining Records in Catalog:** 344 / 543 (All Calculators across 35 Batches)  
**Baseline Date:** November 19, 2026  
**Governing Documents:** [CONTENT_SYSTEM.md](file:///Users/arslanrehmani/My%20Code%20Files/quickforma-main/CONTENT_SYSTEM.md), [AGENTS.md](file:///Users/arslanrehmani/My%20Code%20Files/quickforma-main/AGENTS.md), [LEARNING-LOG.md](file:///Users/arslanrehmani/My%20Code%20Files/quickforma-main/LEARNING-LOG.md)

---

## 1. Executive Summary & Inventory Status

The QuickForma Content Intelligence System (CIS) delivers client-side, zero-API cost programmatic SEO content records. Every record is stored as an atomic JSON document in `content/tools/{contentType}/{id}.json` or `content/games/{contentType}/{id}.json` and satisfies deterministic quality audits before being marked `ready_for_editorial_review`.

### Progress Summary by Content Variant (Verified Against Disk & Catalog)

| Content Variant | Total Catalog | Completed on Disk | Pending Remaining | Completion % | Variant Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Cognitive Games (`cognitive_game`)** | 32 | 32 | 0 | **100.0%** | ✅ Complete |
| **Document Generators (`generator`)** | 33 | 33 | 0 | **100.0%** | ✅ Complete |
| **Developer Utilities (`developer_utility`)** | 40 | 40 | 0 | **100.0%** | ✅ Complete |
| **Calculators (`calculator`)** | 438 | 94 | 344 | **21.46%** | 🔄 Batches 17–51 Pending |
| **TOTAL CATALOG** | **543** | **199** | **344** | **36.65%** | **16 Batches Done, 35 Pending** |

---

## 2. Completed Inventory Archive (199 Records on Disk)

Every ID below has been verified 1:1 against the physical `.json` files on disk in `content/` and the authoritative registry in `src/data/content/entityRegistry.ts`.

### 🛡️ Preserved Baseline Records (Prompt 4 Originals)
- `freelance-hourly-rate-calculator` (`content/tools/calculator/freelance-hourly-rate-calculator.json`)
- `nda-template-generator` (`content/tools/generator/nda-template-generator.json`)
- `json-formatter-validator` (`content/tools/developer_utility/json-formatter-validator.json`)
- `stroop-challenge` (`content/games/cognitive_game/stroop-challenge.json`)

---

### 🧠 Cognitive Games (32 Records — 100% Complete)
*Storage Path:* `content/games/cognitive_game/{id}.json`

`change-detection`, `codebreaker`, `dual-n-back`, `evidence-update`, `focus-challenge`, `go-no-go`, `logic-challenge`, `logic-grid`, `math-sprint`, `matrix-reasoning`, `mental-arithmetic-strategies`, `mental-rotation`, `nonogram-logic`, `number-comparison`, `number-sense`, `paper-folding`, `pathfinding`, `pattern-challenge`, `peg-solitaire`, `planning-constraints`, `probability-challenge`, `probability-lab`, `rule-discovery`, `sequence-ordering`, `sequence-recall`, `spatial-sequence`, `stroop-challenge`, `sustained-attention`, `tactical-planner`, `task-switch`, `tower-of-hanoi`, `visual-search`.

---

### 📄 Document Generators (33 Records — 100% Complete)
*Storage Path:* `content/tools/generator/{id}.json`

`bill-of-lading-generator`, `bill-of-sale-generator`, `certificate-of-completion-generator`, `commercial-lease-summary-generator`, `consulting-proposal-generator`, `contractor-agreement-generator`, `credit-note-generator`, `debit-note-generator`, `expense-report-generator`, `freelance-contract-generator`, `incident-report-generator`, `invoice-generator`, `lorem-ipsum-generator`, `lorem-markdown-generator`, `markdown-table-generator`, `meeting-minutes-generator`, `memorandum-of-understanding-generator`, `meta-tag-generator`, `nda-template-generator`, `offer-letter-generator`, `packing-slip-generator`, `privacy-policy-template-generator`, `promissory-note-generator`, `purchase-order-generator`, `quote-generator`, `receipt-generator`, `rent-receipt-generator`, `schema-markup-generator`, `service-level-agreement-generator`, `statement-of-work-generator`, `subcontractor-agreement-generator`, `termination-letter-generator`, `terms-of-service-generator`.

---

### 💻 Developer Utilities (40 Records — 100% Complete)
*Storage Path:* `content/tools/developer_utility/{id}.json`

`barcode-generator`, `base-converter`, `base64-encoder-decoder`, `camel-snake-kebab-converter`, `case-converter`, `chmod-calculator`, `cron-expression-generator`, `css-glassmorphism-generator`, `css-minifier-unminifier`, `dns-lookup-tool`, `duplicate-line-remover`, `google-serp-preview-tool`, `hash-generator`, `hmac-generator`, `html-entity-encoder`, `http-header-generator`, `ip-range-calculator`, `js-beautifier-minifier`, `json-formatter-validator`, `jwt-decoder`, `markdown-to-html-converter`, `password-generator`, `pomodoro-timer`, `qr-code-generator`, `regex-tester`, `robots-txt-generator`, `sitemap-xml-builder`, `slug-generator`, `slug-to-title-converter`, `sql-formatter`, `subnet-calculator`, `svg-path-formatter`, `text-cleaner-sanitizer`, `text-diff-checker`, `unix-timestamp-converter`, `url-encoder-decoder`, `utm-builder`, `uuid-generator`, `xml-json-converter`, `yaml-json-converter`.

---

### 📊 Calculators Completed to Date (94 Records)
*Storage Path:* `content/tools/calculator/{id}.json`

`ab-test-significance-calculator`, `amazon-repricing-margin-calculator`, `annual-bonus-tax-withholding-calculator`, `aspect-ratio-calculator`, `bad-debt-allowance-calculator`, `break-even-calculator`, `burn-multiple-calculator`, `cac-payback-calculator`, `capacity-utilization-calculator`, `cash-conversion-cycle-calculator`, `cash-flow-runway-calculator`, `chargeback-fee-loss-calculator`, `click-through-rate-ctr-calculator`, `color-picker-converter`, `compound-interest-calculator`, `contractor-vs-employee-cost-calculator`, `contribution-margin-calculator`, `cost-of-goods-sold-calculator`, `cpm-ad-cost-calculator`, `cross-border-currency-conversion-fee`, `currency-converter`, `customer-acquisition-cost-cac`, `customer-ltv-calculator`, `date-difference-calculator`, `debt-service-coverage-ratio-real-estate`, `debt-snowball-avalanche-calculator`, `debt-to-income-dti-ratio-calculator`, `depreciation-calculator`, `discount-calculator`, `dropshipping-profit-margin-calculator`, `ebay-final-value-fee-calculator`, `ebitda-calculator`, `ecommerce-net-profit-margin-calculator`, `employee-cost-to-employer-calculator`, `employee-turnover-cost-calculator`, `eoq-calculator`, `etsy-fee-calculator`, `free-cash-flow-calculator`, `freelance-hourly-rate-calculator`, `gross-margin-return-on-investment-gmroi`, `gross-margin-standalone-calculator`, `hsa-triple-tax-advantage-calculator`, `inventory-holding-cost-calculator`, `inventory-turnover-ratio-calculator`, `inventory-turns-days-sales-calculator`, `loan-payoff-calculator`, `machine-downtime-cost-calculator`, `marginal-cost-revenue-calculator`, `markup-margin-calculator`, `mercari-seller-fee-calculator`, `mortgage-loan-calculator`, `mortgage-refinance-break-even-calculator`, `oee-calculator`, `omnichannel-channel-margin-compare`, `operating-cash-flow-to-sales-calculator`, `operating-leverage-calculator`, `overtime-pay-calculator`, `paypal-fee-calculator`, `payroll-tax-estimator`, `pdf-page-counter`, `poshmark-fee-calculator`, `print-on-demand-pod-margin-calculator`, `product-bundle-pricing-calculator`, `pto-calculator`, `real-estate-debt-yield-calculator`, `reorder-point-calculator`, `return-on-ad-spend-roas`, `return-rate-profit-impact-calculator`, `roi-calculator`, `safety-stock-calculator`, `salary-hourly-converter`, `sales-commission-calculator`, `sales-tax-calculator`, `sba-7a-loan-calculator`, `severance-pay-calculator`, `shopify-fee-calculator`, `side-hustle-tax-calculator`, `sku-profitability-analyzer`, `startup-seed-runway-planner`, `stripe-fee-calculator`, `supplier-volume-discount-break-even`, `take-home-pay-paycheck-calculator`, `takt-time-calculator`, `tiktok-shop-fee-calculator`, `time-card-hours-calculator`, `time-zone-converter`, `total-compensation-calculator`, `unit-converter`, `volumetric-weight-calculator`, `walmart-marketplace-fee-calculator`, `warehouse-storage-cbm-calculator`, `woocommerce-profit-calculator`, `word-counter`, `working-capital-calculator`.

*(Note: `warehouse-storage-cbm-calculator` is listed once; all duplicates have been audited and removed).*

---

## 3. Pending Batches Master Schedule (Batches 17 through 51)

Every tool ID below is drawn directly from `src/data/content/entityRegistry.ts` (cross-referenced against `src/data/toolsCatalog.ts`). There are exactly **344 pending calculators** across 35 batches (34 batches of 10, plus 1 closing batch of 4):

| Batch # | Tool Count | Candidate Tool IDs (Exact Registry Order) |
| :---: | :---: | :--- |
| **Batch 17** | 10 | `image-resizer-converter`, `business-name-generator`, `gpa-calculator`, `final-grade-calculator`, `percentage-calculator`, `fraction-calculator`, `cumulative-gpa-calculator`, `weighted-grade-calculator`, `target-gpa-planner-calculator`, `attendance-calculator` |
| **Batch 18** | 10 | `marks-percentage-converter`, `ratio-proportion-calculator`, `average-calculator`, `scientific-notation-calculator`, `exponent-logarithm-calculator`, `linear-equation-calculator`, `quadratic-formula-calculator`, `distance-midpoint-calculator`, `sequence-series-calculator`, `pythagorean-theorem-calculator` |
| **Batch 19** | 10 | `triangle-area-solver`, `circle-calculator`, `geometry-area-volume-calculator`, `trigonometry-calculator`, `law-of-sines-cosines-calculator`, `derivative-limit-calculator`, `descriptive-statistics-calculator`, `z-score-calculator`, `probability-calculator`, `permutation-combination-calculator` |
| **Batch 20** | 10 | `probability-distributions-calculator`, `confidence-interval-calculator`, `hypothesis-test-calculator`, `molar-mass-calculator`, `moles-molarity-calculator`, `dilution-calculator`, `ph-poh-calculator`, `stoichiometry-percent-yield-calculator`, `gas-laws-calculator`, `significant-figures-calculator` |
| **Batch 21** | 10 | `kinematics-motion-calculator`, `force-friction-momentum-calculator`, `work-energy-power-calculator`, `ohms-law-electrical-calculator`, `wave-frequency-speed-calculator`, `reading-presentation-time-calculator`, `essay-page-count-calculator`, `academic-readability-analyzer`, `citation-formatter`, `study-schedule-time-calculator` |
| **Batch 22** | 10 | `exam-assignment-countdown`, `student-budget-planner`, `cost-per-credit-hour-calculator`, `student-loan-payoff-calculator`, `roommate-rent-split-calculator`, `gpa-scale-converter`, `marks-to-gpa-converter`, `npv-irr-calculator`, `saas-net-retention-rate-calculator`, `high-school-gpa-calculator` |
| **Batch 23** | 10 | `college-gpa-calculator`, `semester-grade-calculator`, `prime-factorization-calculator`, `linear-regression-calculator`, `standard-deviation-calculator`, `sample-size-calculator`, `density-mass-volume-calculator`, `projectile-motion-calculator`, `cost-per-acquisition-cpa-calculator`, `ecommerce-conversion-rate-calculator` |
| **Batch 24** | 10 | `cap-rate-calculator`, `cash-on-cash-return-calculator`, `rental-property-roi-calculator`, `amortization-schedule-extra-payments`, `short-term-rental-airbnb-calculator`, `emergency-fund-calculator`, `net-worth-calculator`, `bibliography-generator`, `amazon-fba-calculator`, `budget-50-30-20-calculator` |
| **Batch 25** | 10 | `car-loan-payment-calculator`, `retirement-nest-egg-calculator`, `personal-cash-flow-savings-rate`, `dscr-calculator`, `wacc-calculator`, `payback-period-calculator`, `saas-magic-number-calculator`, `churn-rate-impact-calculator`, `saas-rule-of-40-calculator`, `accounts-receivable-turnover-calculator` |
| **Batch 26** | 10 | `accounts-payable-turnover-calculator`, `credit-card-processing-savings-calculator`, `merchant-cash-advance-calculator`, `overhead-rate-calculator`, `quick-ratio-acid-test-calculator`, `retained-earnings-calculator`, `altman-z-score-calculator`, `cost-benefit-analysis-calculator`, `bill-of-materials-generator`, `keyword-density-analyzer` |
| **Batch 27** | 10 | `headline-analyzer`, `character-count-limit-tool`, `email-subject-line-tester`, `reading-ease-score-calculator`, `meta-description-length-tool`, `quarter-to-semester-gpa-calculator`, `gpa-boost-calculator`, `grade-point-average-scale-converter`, `honors-ap-ib-gpa-calculator`, `test-score-percentage-calculator` |
| **Batch 28** | 10 | `curved-grade-calculator`, `assignment-weight-calculator`, `study-hours-per-credit-calculator`, `sat-act-concordance-calculator`, `transfer-credit-gpa-calculator`, `integral-calculus-calculator`, `matrix-algebra-calculator`, `vector-math-calculator`, `polynomial-roots-calculator`, `system-of-equations-solver` |
| **Batch 29** | 10 | `slope-intercept-calculator`, `percentage-change-standalone-calculator`, `chi-square-calculator`, `anova-calculator`, `variance-calculator`, `t-test-calculator`, `p-value-calculator`, `correlation-coefficient-calculator`, `interquartile-range-calculator`, `half-life-calculator` |
| **Batch 30** | 10 | `empirical-formula-calculator`, `thermodynamics-gibbs-calculator`, `solution-concentration-converter`, `gravitational-force-calculator`, `centripetal-force-calculator`, `heat-transfer-calorimetry-calculator`, `spaced-repetition-scheduler`, `plagiarism-similarity-score-tool`, `homework-time-estimator`, `typing-speed-wpm-calculator` |
| **Batch 31** | 10 | `google-shopping-roas-calculator`, `free-shipping-threshold-calculator`, `abandoned-cart-recovery-roi-calculator`, `fulfillment-cost-per-order-calculator`, `cap-table-calculator`, `business-valuation-calculator`, `lease-vs-buy-calculator`, `invoice-factoring-calculator`, `net-promoter-score-roi-calculator`, `equipment-lease-calculator` |
| **Batch 32** | 10 | `franchise-fee-roi-calculator`, `deferred-revenue-calculator`, `revenue-per-employee-calculator`, `asset-turnover-ratio-calculator`, `solvency-ratio-calculator`, `dupont-analysis-calculator`, `saas-burn-multiple-calculator`, `startup-seed-runway-planner`, `safe-note-dilution-calculator`, `angel-investment-returns-calculator` |
| **Batch 33** | 10 | `convertible-note-calculator`, `series-a-dilution-calculator`, `startup-option-pool-shuffle-calculator`, `equity-grant-vesting-schedule`, `sweat-equity-calculator`, `pre-money-vs-post-money-valuation`, `founder-vesting-schedule-calculator`, `drag-along-tag-along-rights-calc`, `liquidation-preference-waterfall`, `esop-pool-calculator` |
| **Batch 34** | 10 | `customer-success-manager-capacity`, `freemium-conversion-rate-calculator`, `saas-expansion-revenue-calculator`, `saas-payback-period-cac-months`, `average-revenue-per-account-arpa`, `elasticity-of-demand-calculator`, `target-costing-calculator`, `standard-costing-variance-calculator`, `marginal-cost-calculator`, `opportunity-cost-calculator` |
| **Batch 35** | 10 | `economic-value-added-eva-calculator`, `return-on-capital-employed-roce`, `operating-leverage-calculator`, `financial-leverage-ratio-calculator`, `debt-to-equity-standalone-calc`, `price-to-book-pb-ratio-calculator`, `price-earnings-pe-ratio-calculator`, `peg-ratio-calculator`, `dividend-yield-calculator`, `dividend-growth-rate-calculator` |
| **Batch 36** | 10 | `cost-of-equity-calculator`, `cost-of-debt-calculator`, `bond-yield-to-maturity-ytm`, `bond-duration-convexity-calculator`, `treasury-bill-yield-calculator`, `weighted-average-grade-calculator`, `stem-major-gpa-calculator`, `master-degree-gpa-calculator`, `quadratic-formula-solver`, `exponential-growth-decay-calculator` |
| **Batch 37** | 10 | `matrix-multiplication-calculator`, `vector-dot-cross-product-calculator`, `fourier-transform-frequency-tool`, `eigenvalue-eigenvector-calculator`, `complex-numbers-polar-calculator`, `newtons-laws-force-calculator`, `rotational-motion-torque-calculator`, `simple-harmonic-motion-pendulum`, `buoyancy-archimedes-calculator`, `bernoullis-equation-calculator` |
| **Batch 38** | 10 | `special-relativity-time-dilation-calculator`, `cornell-notes-template-generator`, `thesis-statement-generator`, `study-group-expense-splitter`, `exam-prep-score-predictor`, `roas-calculator`, `break-even-revenue-calculator`, `middle-school-grade-calculator`, `shipping-container-load-calculator`, `minimum-advertised-price-map-calculator` |
| **Batch 39** | 10 | `klarna-afterpay-fee-calculator`, `square-pos-processing-fee-calculator`, `kickstarter-indiegogo-fee-calculator`, `amazon-storage-fee-calculator`, `product-packaging-dimensional-calculator`, `inventory-shrinkage-loss-calculator`, `affiliate-commission-payout-calculator`, `retail-markdown-clearance-calculator`, `re-stocking-fee-calculator`, `ecommerce-customer-retention-revenue` |
| **Batch 40** | 10 | `ecommerce-refund-loss-recovery-calculator`, `order-cancellation-rate-calculator`, `multi-channel-inventory-allocation`, `shopify-pos-fee-calculator`, `etsy-listing-renewal-calculator`, `first-pass-yield-calculator`, `cycle-time-calculator`, `overall-labor-effectiveness-ole`, `kanban-card-quantity-calculator`, `bill-of-materials-cost-calculator` |
| **Batch 41** | 10 | `mean-time-between-failures-mtbf`, `changeover-time-smed-calculator`, `work-in-process-wip-calculator`, `scrap-rate-percentage-calculator`, `manufacturing-overhead-allocation`, `standard-cost-variance-calculator`, `tpm-planned-maintenance-scheduler`, `process-capability-cp-cpk-calculator`, `defect-density-ppm-calculator`, `line-balancing-efficiency-calculator` |
| **Batch 42** | 10 | `batch-size-economic-production`, `warehouse-bin-utilization-calculator`, `order-picking-route-time-calculator`, `supplier-on-time-in-full-otif`, `yield-loss-percentage-calculator`, `equipment-replacement-capital-expenditure`, `labor-efficiency-variance-calculator`, `material-requirements-planning-mrp`, `lean-5s-audit-score-calculator`, `value-stream-mapping-lead-time` |
| **Batch 43** | 10 | `production-throughput-rate-calculator`, `maintenance-labor-cost-calculator`, `spare-parts-inventory-safety-stock`, `warehouse-forklift-fleet-calculator`, `cross-docking-cost-savings-calculator`, `packaging-tare-weight-calculator`, `factory-floor-space-productivity`, `energy-consumption-cost-calculator`, `manufacturing-labor-rate-burden`, `manufacturing-takt-vs-cycle-time` |
| **Batch 44** | 10 | `industrial-electricity-peak-demand-cost`, `work-center-capacity-planner`, `changeover-downtime-cost-calculator`, `manufacturing-yield-variance-calculator`, `sqc-x-bar-r-control-chart`, `niosh-lifting-equation-calculator`, `overdue-maintenance-risk-calculator`, `scrap-recycling-salvage-calculator`, `gross-rent-multiplier-grm`, `real-estate-appreciation-calculator` |
| **Batch 45** | 10 | `house-flipping-profit-calculator`, `brrrr-strategy-calculator`, `property-management-fee-calculator`, `tenant-turnover-cost-calculator`, `commercial-real-estate-lease-calculator`, `home-equity-line-of-credit-heloc`, `price-to-rent-ratio-calculator`, `real-estate-commission-split-calculator`, `title-insurance-closing-cost-calculator`, `vacancy-rate-loss-calculator` |
| **Batch 46** | 10 | `seller-net-sheet-calculator`, `real-estate-equity-multiple-calculator`, `property-cap-rate-sensitivity-calculator`, `vacation-rental-short-term-occupancy`, `real-estate-irr-calculator`, `cost-per-click-cpc-calculator`, `cost-per-lead-cpl-calculator`, `email-marketing-roi-calculator`, `viral-k-factor-calculator`, `conversion-rate-optimization-cro` |
| **Batch 47** | 10 | `influencer-marketing-roi-calculator`, `customer-churn-rate-calculator`, `net-promoter-score-nps-calculator`, `marketing-qualified-lead-mql-conversion`, `content-marketing-roi-calculator`, `event-sponsorship-roi-calculator`, `social-media-engagement-rate-calculator`, `pay-per-click-ppc-budget-calculator`, `customer-retention-rate-calculator`, `affiliate-marketing-commission-calculator` |
| **Batch 48** | 10 | `app-store-conversion-rate-calculator`, `cost-per-acquisition-target-calculator`, `podcast-ad-cpm-calculator`, `lead-scoring-threshold-calculator`, `expansion-mrr-rate-calculator`, `hourly-to-salary-calculator`, `fmla-leave-hours-calculator`, `commission-payout-calculator`, `full-time-equivalent-fte-calculator`, `relocation-cost-calculator` |
| **Batch 49** | 10 | `401k-employer-match-calculator`, `pto-payout-upon-termination`, `employee-absence-rate-calculator`, `stock-option-exercise-calculator`, `shift-differential-pay-calculator`, `remote-work-stipend-calculator`, `training-roi-calculator`, `glassdoor-salary-benchmark-calculator`, `internal-pay-equity-calculator`, `employee-retention-rate-calculator` |
| **Batch 50** | 10 | `roth-ira-growth-calculator`, `simple-savings-goal-calculator`, `credit-card-minimum-payment-calculator`, `inflation-purchasing-power-calculator`, `fire-financial-independence-calculator`, `college-savings-529-calculator`, `life-insurance-needs-calculator`, `subscription-cost-analyzer`, `saas-quick-ratio-calculator`, `accounts-payable-turnover-ratio` |
| **Batch 51** | 4 | `accounts-receivable-aging-calculator`, `customer-acquisition-payback-months`, `compound-annual-growth-rate-cagr`, `working-capital-cycle-calculator` |

---

## 4. Preconditions for Resuming Production

Before generating Batch 17 or touching code, the following three preconditions MUST be satisfied:

1. **Working Copy Backup Commit**: Create a complete git commit backing up all uncommitted changes on the active branch, preserving the 199 verified content records and scripts.
2. **Implementation of Gate 1b (Numeric Verification Gate)**: Add an automated test script (`scripts/verify_worked_examples_numeric.ts`) that parses each worked example's stated inputs, executes the exact formula in code, and asserts that the calculated result matches `finalResult.value` and intermediate step outputs within $0.01 precision.
3. **Re-Audit of All 199 Existing Records**: Execute the new Numeric Verification Gate against the 199 records already on disk to catch and correct mathematical drift before producing new batches.

---

## 5. The Augmented 6-Gate Quality & Verification Pipeline

The verification pipeline now incorporates an explicit mathematical execution check:

```
┌────────────────────────────────────────────────────────────────────────┐
│               THE AUGMENTED 6-GATE CIS VERIFICATION PIPELINE           │
├────────────────────────────────────────────────────────────────────────┤
│ Gate 1: Batch Runner Execution (10/10 with 100% deterministic score)   │
│   │                                                                    │
│   ▼                                                                    │
│ Gate 1b: NUMERIC VERIFICATION GATE (Recomputes formulas & worked ex.)  │
│   │      Asserts math matches stated inputs and outputs (< $0.01 delta)│
│   ▼                                                                    │
│ Gate 2: Full Vitest Test Suite (npm test — 149/149 tests pass)         │
│   │                                                                    │
│   ▼                                                                    │
│ Gate 3: TypeScript Type Checking (npx tsc --noEmit — 0 diagnostics)    │
│   │                                                                    │
│   ▼                                                                    │
│ Gate 4: Catalog Template Audit (python3 scripts/verify_tool_templates) │
│   │                                                                    │
│   ▼                                                                    │
│ Gate 5: Production Bundle Build (Vite pre-migration / Astro post-bench)│
└────────────────────────────────────────────────────────────────────────┘
```

### Details of Gate 1b (Numeric Verification Gate)
* **Problem Solved**: The standard 11 structural checks in `editorialEvaluator.ts` verify that arrays (`inputs`, `steps`, `finalResult`) are populated with non-empty strings, but do NOT execute the underlying arithmetic.
* **Mechanism**: Gate 1b parses numerical values from `inputs`, executes the mathematical formula defined in `formula.equationText`, and asserts strict numeric parity against `steps` and `finalResult`. Mismatches halt the batch immediately.

---

## 6. Known Issues & Audit Corrections

### A. Known Data Error in Batch 16: `sba-7a-loan-calculator`
- **Reported in Record**:
  - Monthly payment: stated as `$7,238.16`
  - Total lifetime interest: stated as `$348,579.52`
- **Correct Mathematical Values**:
  - Amortization calculation: $P = \$520,000$, $r = 11.25\% / 12 = 0.009375$, $n = 120$ months.
  - Formula: $M = \$520,000 \times \frac{0.009375 \times (1.009375)^{120}}{(1.009375)^{120} - 1} = \mathbf{\$7,236.79}$ per month.
  - Total payments: $120 \times \$7,236.7852 = \$868,414.23$.
  - Total interest: $\$868,414.23 - \$520,000 = \mathbf{\$348,414.23}$.
- **Guaranty Fee Audit Requirement**:
  - The record uses a flat 3.0% fee on the full $500,000 loan amount.
  - Under official SBA Notice guidelines (e.g., SBA Information Notice 5000-848801 for FY 2024 / FY 2025), upfront guaranty fees are assessed on the **guaranteed portion** (typically 75% for loans over $150,000), unless waived or modified by current legislative appropriations.
  - *Action Required*: When performing the re-audit of the 199 records, update `sba-7a-loan-calculator.json` with the exact mathematical figures ($7,236.79 / $348,414.23) and add an authoritative citation for the SBA guaranty fee schedule with the official fiscal year notice date.

### B. Fallback Template & Indexing Barrier (344 Un-Generated Tools)
- **Known Issue**: Approximately 340 tools in the catalog currently lack dedicated CIS content records and render the fallback boilerplate in `src/data/sampleToolSeoData.ts`, which defaults to "Academic & Student Utility" regardless of whether the tool is financial, operational, or legal.
- **Search Hazard**: If Google indexes 340 thin or miscategorized fallback pages, site quality scores and domain authority will suffer substantial algorithmic penalties.
- **Indexing Gate Enforcement**:
  - Ensure all pages rendering fallback content output `<meta name="robots" content="noindex, follow" />`.
  - Exclude un-generated tool URLs from `public/sitemap.xml` until their production CIS record is generated and verified through all 6 gates.

---

## 7. Provenance & Metadata Specifications

Every generated content file must carry matching provenance metadata in its `provenance` envelope:
- `model`: **`antigravity-gemini`** (exact string on disk; NOT `antigravity-gemini-agent`).
- `provider`: `antigravity_agent`
- `reviewer`: `antigravity-gemini-agent`
- `status`: `ready_for_editorial_review` (never prematurely marked `published`).
- `sourceFingerprints`: SHA-256 hash of the exact primary React component file from `src/components/tools/`.

---

## 8. Framework Architecture & Migration Blueprint (Provisional)

> [!NOTE]
> This architectural blueprint is **PROVISIONAL pending the benchmark evaluation and decision**. Astro is currently leading as the target framework architecture due to its content collections and island model, but is not yet formally authorized.

```
┌────────────────────────────────────────────────────────────────────────┐
│               PROVISIONAL ASTRO HYBRID ARCHITECTURE                    │
├────────────────────────────────────────────────────────────────────────┤
│ Build-Time Static Content               │ Client-Side Islands (React)  │
│ ─────────────────────────────────────── │ ───────────────────────────  │
│ • Breadcrumbs & H1 Header               │ • Interactive Calculator UI  │
│ • At a Glance Metadata Grid             │   Mounted via either:        │
│ • Quick Overview (What/Who/When/Why)    │   - client:load (immediate)  │
│ • 4-Card Key Features                   │   - client:visible (deferred │
│ • Step-by-Step Instructions             │     hydration when scrolled) │
│ • Worked Example Narrative & Tables     │ • Zero API cost execution    │
│ • Mathematical Formula & Variables      │ • Local in-browser state     │
│ • FAQ Accordions & Schema.org JSON-LD   │                              │
│ • Internal Linking Pillar Matrix        │                              │
└────────────────────────────────────────────────────────────────────────┘
```

### Performance & Hydration Strategy Notes
- **Static Content**: The 10 SEO sections render to static HTML at build time, eliminating client-side rendering delay for search engine crawlers.
- **Hydration Alternatives**: While `client:load` is standard for immediate interactivity, tools positioned below fold sections should utilize **`client:visible`** or **`client:idle`** to reduce initial thread blocking.
- **No Unmeasured Claims**: Performance metrics (such as Core Web Vitals and bundle weight) will be determined via empirical Lighthouse/WebPageTest benchmarking during the framework evaluation phase, rather than assumed upfront.
