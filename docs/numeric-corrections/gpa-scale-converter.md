# gpa-scale-converter: 4.0 <-> 4.33 conversion

**Defect:** the tool converted between scales by proportion (x4.33/4.0). On registrar scales that differ only in the value of A+, every other letter grade has the same points, so proportional scaling is wrong: an A- average (3.67) was shown as **3.97** on the 4.33 scale and a B average (3.0) as **3.25**; going the other way a 3.67 on the 4.33 scale became **3.38** unweighted (letter grade "B+" instead of "A-").
**Correction (`src/utils/calculators/gpaScale.ts`):** 4.0 and 4.33 averages convert unchanged (up to 4.0); a 4.33-scale value above 4.0 caps at 4.0 unweighted. The 5.0 weighted conversion remains a documented proportional approximation and the notes now say that A+ counts and course weighting cannot be recovered from an average.

## Sources (registrar pages, checked 2026-11-21)
Arizona State University registrar GPA calculator (A+ 4.33, cumulative GPA capped at 4.00), University of Iowa catalog (A+ 4.33), Acadia University registrar (A+ 4.33), University of Nebraska-Lincoln registrar (A+ 4.00), University of Illinois registrar (A+ 4.00), Rice University (A+ was 4.33 before Fall 2018, 4.00 since). All list A 4.00, A- 3.67, B+ 3.33, B 3.00.

## Before / after
| Input | Before | After |
| --- | --- | --- |
| 3.67 on the 4.0 scale -> 4.33 scale | 3.97 | 3.67 |
| 3.0 on the 4.0 scale -> 4.33 scale | 3.25 | 3.0 |
| 3.67 on the 4.33 scale -> unweighted 4.0 / letter | 3.38 / B+ | 3.67 / A- |
| 4.33 on the 4.33 scale -> unweighted 4.0 | 4.0 | 4.0 |
Tests: `tests/calculators/gpaScale.test.ts` (24): the 12 standard grade points convert unchanged in both directions, the A- case, the 4.33 cap, the 5.0 approximation and the new notes. The test that encoded 3.25 was corrected.

## UNRESOLVED for an academic reviewer
1. 5.0 weighted <-> 4.0 unweighted is not derivable from an average; the proportional estimate is retained and labelled. Decide whether to keep it, replace it by a range, or remove it.
2. Whether A+ should be treated as 4.33 or 4.0 depends on the institution; the tool cannot know. Consider asking the user which scale their school uses for A+.
3. The letter-grade / percentage table (College Board style) is approximate; institutions differ.
