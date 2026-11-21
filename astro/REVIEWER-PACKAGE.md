# Numeric reviewer package (Stage 90–100 follow-up)

**No reviewer has been appointed, no tool has external sign-off, and nothing here claims any.** Automated tests prove that code matches a reference, not that the reference is the right rule.
This package is what a qualified reviewer needs to judge the rules, formulas and sample outputs of the six corrected tools. Code and tests are on the local branch `fix/numeric-corrections` (not pushed); per-tool notes are in `docs/numeric-corrections/` on that branch.

## 1. Reviewer roles and qualifications
| Reviewer | Qualification to look for | Tools | What they must decide |
| --- | --- | --- | --- |
| **US tax and payroll professional** | CPA or IRS Enrolled Agent with payroll and individual-income-tax experience; can read IRS Rev. Procs and Publication 15 | payroll-tax-estimator, take-home-pay-paycheck-calculator, employee-cost-to-employer-calculator, **side-hustle-tax-calculator** (and later: severance, bonus, side-hustle, HSA, overtime) | Is an annualised-bracket estimate acceptable for the stated purpose or must it follow Publication 15-T percentage-method withholding? Are the Single/Joint/Head-of-household tables, standard deductions, FICA and Additional Medicare rules applied correctly? Is the pre-tax treatment (FICA base unchanged) acceptable? Is the SUTA 10,000 wage-base assumption acceptable or must a state table be added? What disclaimers are required? |
| **SBA 7(a) lending specialist** | Lender-side SBA loan officer or packager with current SOP 50 10 knowledge | sba-7a-loan-calculator | Is the fee on the guaranteed portion with the FY2027 tiers presented correctly? Should the guaranty percentage be an input? Which fee waivers (veteran Express, manufacturers, other FY2027 relief) must be modelled? Is financing of the fee and packaging charges a realistic default? Who maintains the schedule each October 1? |
| **Academic registrar or credential evaluator** | Registrar, admissions or credential-evaluation experience (for example a NACES-member evaluator) | gpa-scale-converter (and gpa-calculator, final-grade-calculator) | Are 4.0 <-> 4.33 conversions (identity below A+) acceptable? Should the 5.0 weighted estimate be kept, shown as a range, or removed? Should the tool ask which scale the institution uses for A+? Is the percentage/letter table acceptable or misleading? |
| **Finance professional** (optional, for the loan-payoff and debt tools) | Lending or personal-finance background | loan-payoff-calculator, debt tools | Payment-timing and compounding assumptions; wording of "payment too low" |

**Independence rule:** the reviewer should not be the person who wrote the references. They should examine the formulas and outputs below and the cited sources, then either sign off, request changes or reject, in writing, per tool.

## 2. What to give the reviewer
- This document, the per-tool notes (`docs/numeric-corrections/*.md`), and the case files (`tests/numeric/*.mjs` in the migration branch; `tests/calculators/*.test.ts` in the fix branch).
- Primary sources already read: IRS Rev. Proc. 2025-32 (tables 1–3, section 4.14), IRS Publication 15 (2026), SBA Information Notices 5000-881797 (FY2027) and 5000-872051 (FY2026, expired), sba.gov 7(a) terms and conditions, and six university registrar pages for the GPA scale (listed in the GPA note). Dates checked: 2026-11-21.
- The live tool pages for interactive checking after the fixes are deployed to a preview (not yet possible: nothing is pushed).
- Status of every tool in the register: **`pending_external_review`**. Automated tests establish computational consistency; they do not establish that the underlying tax or financial rules are legally correct.

## 3. Representative outputs of the corrected engines (generated from the fix branch)
### Payroll tax estimator (2026 rules, annual gross, Single / Married filing jointly / Head of household)
| Gross | Status | Federal income tax | Social Security | Medicare (incl. additional) | Net pay |
| --- | --- | --- | --- | --- | --- |
| $60,000.00 | single | $5,020.00 | $3,720.00 | $870.00 | $50,390.00 |
| $60,000.00 | married | $2,840.00 | $3,720.00 | $870.00 | $52,570.00 |
| $95,000.00 | head_of_household | $8,488.00 | $5,890.00 | $1,377.50 | $79,244.50 |
| $150,000.00 | single | $24,734.00 | $9,300.00 | $2,175.00 | $113,791.00 |
| $250,000.00 | single | $51,304.00 | $11,439.00 | $4,075.00 | $183,182.00 |
| $250,000.00 | married | $37,468.00 | $11,439.00 | $3,625.00 | $197,468.00 |

### Take-home pay (Single, 2026 rules, biweekly, 4.5% state, 4,000 pre-tax)
| Gross | Federal tax | Social Security | Medicare | State | Net per paycheck |
| --- | --- | --- | --- | --- | --- |
| $45,000.00 | $2,740.00 | $2,790.00 | $652.50 | $1,845.00 | $1,268.17 |
| $85,000.00 | $8,990.00 | $5,270.00 | $1,232.50 | $3,645.00 | $2,379.33 |
| $120,000.00 | $16,690.00 | $7,440.00 | $1,740.00 | $5,220.00 | $3,265.77 |
| $250,000.00 | $50,024.00 | $11,439.00 | $4,075.00 | $11,070.00 | $6,515.08 |

### Loan payoff
| Balance | APR | Payment | Months |
| --- | --- | --- | --- |
| $15,000.00 | 12% | $400.00 | 48 |
| $15,000.00 | 0% | $400.00 | 38 |
| $8,000.00 | 22.9% | $300.00 | 38 |
| $10,000.00 | 12% | $100.00 | never repaid |

### GPA scale converter (input on 4.0 scale)
| GPA | Letter | 4.33-scale value | 5.0 estimate |
| --- | --- | --- | --- |
| 4 | A+ / A | 4 | 5 |
| 3.67 | A- | 3.67 | 4.59 |
| 3.33 | B+ | 3.33 | 4.16 |
| 3 | B | 3 | 3.75 |
| 2 | C | 2 | 2.5 |

### Employer cost (2026 wage base 184,500; 3.2% SUTA on 10,000 assumed; 1.2% comp; 7,500 health; 4% match)
| Salary | Employer payroll taxes | Total cost | Multiplier |
| --- | --- | --- | --- |
| $80,000.00 | $7,442.00 | $98,142.00 | 1.227 |
| $175,000.00 | $15,849.50 | $205,349.50 | 1.173 |
| $250,000.00 | $18,426.00 | $285,926.00 | 1.144 |

### SBA 7(a) upfront guaranty fee (FY2027, assumes maximum guaranty %, maturity over 12 months)
| Loan | Guaranteed portion | Fee |
| --- | --- | --- |
| $100,000.00 | $85,000.00 | $1,700.00 |
| $150,000.00 | $127,500.00 | $2,550.00 |
| $500,000.00 | $375,000.00 | $11,250.00 |
| $700,000.00 | $525,000.00 | $15,750.00 |
| $2,000,000.00 | $1,500,000.00 | $53,750.00 |



### Self-employment tax (Schedule SE 2026; Additional Medicare Tax shown separately)
| Net profit | Other W-2 Social Security wages | Social Security | Medicare | **SE tax** | Additional Medicare Tax (Form 8959) |
| --- | --- | --- | --- | --- | --- |
| $29,500.00 | $0.00 | $3,378.16 | $790.05 | **$4,168.22** | $0.00 |
| $100,000.00 | $0.00 | $11,451.40 | $2,678.15 | **$14,129.55** | $0.00 |
| $100,000.00 | $100,000.00 | $10,478.00 | $2,678.15 | **$13,156.15** | $0.00 |
| $200,000.00 | $0.00 | $22,878.00 | $5,356.30 | **$28,234.30** | $0.00 |
| $250,000.00 | $0.00 | $22,878.00 | $6,695.38 | **$29,573.38** | $277.88 |
| $250,000.00 | $150,000.00 | $4,278.00 | $6,695.38 | **$10,973.38** | $1,627.87 |
| $50,000.00 | $184,500.00 | $0.00 | $1,339.08 | **$1,339.08** | $276.08 |


## 4. Review checklist per tool (the reviewer fills this in; empty means unsigned)
| Tool | Rules/tables correct? | Method acceptable? | Disclaimers adequate? | Verdict (sign off / changes / reject) | Name, credential, date |
| --- | --- | --- | --- | --- | --- |
| payroll-tax-estimator | | | | | |
| take-home-pay-paycheck-calculator | | | | | |
| employee-cost-to-employer-calculator | | | | | |
| sba-7a-loan-calculator | | | | | |
| gpa-scale-converter | | | | | |
| loan-payoff-calculator | | | | | |
| side-hustle-tax-calculator | | | | | |
Sign-offs are recorded in `astro/registry/numeric-verification.json` (`signedOffBy`); a tool is not indexable until its entry is filled in by a named reviewer.

## 5. Open questions that the reviewers must answer (collected from the correction notes)
1. SUTA wage base by state (employer cost). 2. Guaranty percentage input and fee waivers (SBA). 3. 5.0 weighted conversion and A+ value (GPA). 4. Tax-year maintenance: who updates the tables each January (IRS Rev. Proc. and SSA wage base) and each October 1 (SBA schedule), and how a stale year is shown to visitors.
