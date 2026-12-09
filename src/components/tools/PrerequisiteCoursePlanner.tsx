import React, { useState } from "react";
import { GitBranch } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

/**
 * Prerequisite chain planner. A chain of N courses where each needs the previous one takes at least N terms no matter how many
 * courses you take at once; your other required courses need ceil(total ÷ per-term limit) terms. The plan takes the longer of the two.
 */
const DEFAULTS = { chainLength: 4, completedInChain: 1, otherCourses: 12, perTerm: 5, summer: false };

export function planTerms(chainLength: number, completed: number, otherCourses: number, perTerm: number) {
  const chainLeft = Math.max(0, Math.round(chainLength) - Math.min(Math.round(completed), Math.round(chainLength)));
  const totalLeft = chainLeft + Math.max(0, Math.round(otherCourses));
  const byLoad = perTerm > 0 ? Math.ceil(totalLeft / Math.floor(perTerm)) : Infinity;
  const terms = Math.max(chainLeft, byLoad);
  return { chainLeft, totalLeft, byLoad, terms, limitedBy: chainLeft >= byLoad && chainLeft > 0 ? 'chain' as const : 'load' as const };
}

export const PrerequisiteCoursePlanner: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const num = (k: 'chainLength' | 'completedInChain' | 'otherCourses' | 'perTerm', min: number, max: number) => (val: string) =>
    setV((p) => ({ ...p, [k]: Math.min(max, Math.max(min, Math.round(Number(val) || 0))) }));
  const r = planTerms(v.chainLength, v.completedInChain, v.otherCourses, v.perTerm);
  const termsPerYear = v.summer ? 3 : 2;
  const years = r.terms / termsPerYear;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <ToolHeader
            icon={GitBranch}
            title="Prerequisite Chain & Graduation Term Planner"
            description="Work out the fewest terms to finish a prerequisite chain plus your other required courses, given how many courses you take each term."
          />
          <ResetButton onReset={() => setV(DEFAULTS)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Courses in the prerequisite chain" helpText="Each one needs the one before it (e.g. Calculus I → II → III → Differential Equations)" type="number" min={1} max={12} value={v.chainLength} onValueChange={num('chainLength', 1, 12)} />
          <InputField label="Chain courses already completed" type="number" min={0} max={v.chainLength} value={v.completedInChain} onValueChange={num('completedInChain', 0, v.chainLength)} />
          <InputField label="Other required courses still to take" helpText="Courses with no ordering constraint" type="number" min={0} max={80} value={v.otherCourses} onValueChange={num('otherCourses', 0, 80)} />
          <InputField label="Most courses you take per term" type="number" min={1} max={8} value={v.perTerm} onValueChange={num('perTerm', 1, 8)} />
        </div>
        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700 text-sm">
          <input type="checkbox" checked={v.summer} onChange={(e) => setV((p) => ({ ...p, summer: e.target.checked }))} className="rounded text-indigo-600 focus:ring-indigo-500" />
          I can take courses in summer (3 terms a year instead of 2)
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ResultCard variant="light" title="Terms to finish" value={r.totalLeft === 0 ? 'Done' : `${r.terms} terms`}
            subtitle={r.totalLeft === 0 ? 'Nothing left to take' : r.limitedBy === 'chain' ? `Set by the chain: ${r.chainLeft} courses that must be taken one after another` : `Set by course load: ${r.totalLeft} courses at ${v.perTerm} per term`} />
          <ResultCard variant="light" title="Time to finish" value={r.totalLeft === 0 ? '0 years' : `${years.toFixed(1)} years`} subtitle={`${termsPerYear} terms a year`} />
          <ResultCard variant="light" title="Chain progress" value={`${Math.min(v.completedInChain, v.chainLength)} of ${v.chainLength}`} subtitle={`${r.chainLeft} chain course${r.chainLeft === 1 ? '' : 's'} left, one per term`} />
        </div>
        {r.limitedBy === 'chain' && r.chainLeft > 0 && (
          <p className="text-sm text-slate-600">Taking more courses per term will not shorten this plan: the chain is the bottleneck. Starting the next chain course as soon as possible, or a summer term, is what saves time.</p>
        )}
      </div>
    </div>
  );
};
