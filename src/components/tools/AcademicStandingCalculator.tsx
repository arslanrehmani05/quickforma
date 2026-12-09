import React, { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

/**
 * Academic standing check: Dean's List, good standing, warning or probation, plus class year from completed units.
 * Thresholds differ by school, so they are inputs with common defaults (Dean's List 3.50 with 12+ units; probation below 2.00).
 * Class year uses the common semester-credit bands: under 30 freshman, 30-59 sophomore, 60-89 junior, 90+ senior.
 */
const DEFAULTS = { cumulativeGpa: 3.55, termGpa: 3.65, completedUnits: 64, termUnits: 15, deansGpa: 3.5, deansUnits: 12, probationGpa: 2.0 };
const clampGpa = (x: number) => Math.min(5, Math.max(0, x));

export const classYear = (units: number) => (units >= 90 ? 'Senior' : units >= 60 ? 'Junior' : units >= 30 ? 'Sophomore' : 'Freshman');

export const AcademicStandingCalculator: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const set = (k: keyof typeof DEFAULTS, clamp: (x: number) => number) => (val: string) => setV((p) => ({ ...p, [k]: clamp(Number(val) || 0) }));
  const units = (x: number) => Math.max(0, Math.round(x));

  const deansList = v.termGpa >= v.deansGpa && v.termUnits >= v.deansUnits;
  let standing = 'Good Standing';
  let explanation = `Cumulative GPA ${v.cumulativeGpa.toFixed(2)} and term GPA ${v.termGpa.toFixed(2)} are both at or above ${v.probationGpa.toFixed(2)}.`;
  if (v.cumulativeGpa < v.probationGpa) {
    standing = 'Academic Probation';
    explanation = `Cumulative GPA ${v.cumulativeGpa.toFixed(2)} is below ${v.probationGpa.toFixed(2)}. Most schools require raising it within one or two terms to avoid suspension.`;
  } else if (v.termGpa < v.probationGpa) {
    standing = 'Academic Warning';
    explanation = `This term's GPA ${v.termGpa.toFixed(2)} is below ${v.probationGpa.toFixed(2)}, although the cumulative GPA is still above it.`;
  }
  const deansGap = deansList ? '' : v.termUnits < v.deansUnits ? `Needs at least ${v.deansUnits} units this term (you have ${v.termUnits}).` : `Needs a term GPA of ${v.deansGpa.toFixed(2)} (${(v.deansGpa - v.termGpa).toFixed(2)} more).`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <ToolHeader
            icon={ShieldAlert}
            title="Academic Standing & Dean's List Calculator"
            description="Check Dean's List, good standing, academic warning or probation, and your class year, using your school's thresholds."
          />
          <ResetButton onReset={() => setV(DEFAULTS)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <InputField label="Cumulative GPA" type="number" step={0.01} min={0} max={5} value={v.cumulativeGpa} onValueChange={set('cumulativeGpa', clampGpa)} />
          <InputField label="This term's GPA" type="number" step={0.01} min={0} max={5} value={v.termGpa} onValueChange={set('termGpa', clampGpa)} />
          <InputField label="Units completed so far" type="number" min={0} value={v.completedUnits} onValueChange={set('completedUnits', units)} />
          <InputField label="Units this term" type="number" min={0} value={v.termUnits} onValueChange={set('termUnits', units)} />
        </div>

        <details className="rounded-2xl border border-slate-200 bg-slate-50/50">
          <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-slate-800">Your school's thresholds (defaults are common values)</summary>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 pb-4">
            <InputField label="Dean's List minimum term GPA" type="number" step={0.01} min={0} max={5} value={v.deansGpa} onValueChange={set('deansGpa', clampGpa)} />
            <InputField label="Dean's List minimum units" type="number" min={0} value={v.deansUnits} onValueChange={set('deansUnits', units)} />
            <InputField label="Probation below GPA" type="number" step={0.01} min={0} max={5} value={v.probationGpa} onValueChange={set('probationGpa', clampGpa)} />
          </div>
        </details>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ResultCard variant="light" title="Academic standing" value={standing} subtitle={explanation} />
          <ResultCard variant="light" title="Dean's List this term" value={deansList ? 'Qualified' : 'Not yet'} subtitle={deansList ? `Term GPA ${v.termGpa.toFixed(2)} with ${v.termUnits} units meets ${v.deansGpa.toFixed(2)} and ${v.deansUnits} units.` : deansGap} />
          <ResultCard variant="light" title="Class year" value={classYear(v.completedUnits)} subtitle={`${v.completedUnits} units completed (semester-credit bands: 30, 60, 90)`} />
        </div>
        <p className="text-xs text-slate-500">Schools set their own rules, and many also count units earned toward graduation or use quarter credits. Check your catalog for the exact policy.</p>
      </div>
    </div>
  );
};
