import React, { useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import { clearAll, getRecord, saveResult, type GameRecord, type SaveOutcome } from '../../utils/mind/personalBest';

interface PersonalBestPanelProps {
  gameId: string;
  /** Separate records per difficulty, level or size (for example 'hard' or '4'). */
  variant?: string;
  /** 'summary' on the start screen; 'result' on the results screen (records the finished run once, when it appears). */
  mode: 'summary' | 'result';
  /** The finished run's score. Required in 'result' mode. */
  value?: number;
  /** For scores where less is better, such as moves taken or pegs left. */
  lowerIsBetter?: boolean;
  /** Shown after the number, for example 'pts', '%', 'moves' or 'pegs left'. */
  unit?: string;
}

const fmt = (n: number) => (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { maximumFractionDigits: 1 }));

export const PersonalBestPanel: React.FC<PersonalBestPanelProps> = ({ gameId, variant = 'default', mode, value, lowerIsBetter = false, unit = 'pts' }) => {
  const [record, setRecord] = useState<GameRecord | null>(null);
  const [outcome, setOutcome] = useState<SaveOutcome | null>(null);
  const [cleared, setCleared] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const saved = useRef(false);

  useEffect(() => {
    if (mode === 'result') {
      if (saved.current || value === undefined) return;
      saved.current = true; // one run is recorded once, even if the panel re-renders
      const out = saveResult(gameId, value, { variant, lowerIsBetter });
      setOutcome(out);
      setRecord(out.record);
    } else {
      setRecord(getRecord(gameId, variant));
    }
  }, [mode, gameId, variant, value, lowerIsBetter]);

  const onClear = () => {
    if (!confirmClear) { setConfirmClear(true); return; }
    clearAll();
    setRecord(null);
    setOutcome(null);
    setCleared(true);
    setConfirmClear(false);
  };

  let headline: React.ReactNode;
  if (cleared) {
    headline = <span>Saved scores cleared.</span>;
  } else if (mode === 'result' && outcome && !outcome.saved && !outcome.record) {
    headline = <span>This browser can’t store scores (for example in a private window), so this result wasn’t saved.</span>;
  } else if (mode === 'result' && outcome?.record) {
    headline = outcome.isNewBest ? (
      <span>
        <strong className="text-emerald-700">{outcome.previousBest === null ? 'First score saved.' : 'New personal best!'}</strong>{' '}
        {fmt(outcome.record.best)} {unit}
        {outcome.previousBest !== null && <> (previous best {fmt(outcome.previousBest)} {unit})</>}
      </span>
    ) : (
      <span>
        Your best is <strong>{fmt(outcome.record.best)} {unit}</strong>. You have played {outcome.record.plays} times.
      </span>
    );
  } else if (record) {
    headline = (
      <span>
        Your best: <strong>{fmt(record.best)} {unit}</strong> · played {record.plays} {record.plays === 1 ? 'time' : 'times'}
        {record.recent.length > 1 && <> · last: {fmt(record.recent[0].value)} {unit}</>}
      </span>
    );
  } else {
    headline = <span>No score saved yet. Your best result will appear here after you play.</span>;
  }

  return (
    <div className="text-left bg-amber-50/60 border border-amber-200 rounded-2xl p-4 space-y-2" data-personal-best>
      <p className="flex items-start gap-2 text-sm text-slate-800">
        <Trophy className="w-4 h-4 mt-0.5 text-amber-600 shrink-0" aria-hidden="true" />
        {headline}
      </p>
      <p className="text-xs text-slate-600">
        Scores are saved in this browser only, so they are not permanent.
      </p>
      <details className="text-xs text-slate-600">
        <summary className="cursor-pointer font-semibold text-slate-700">What does that mean?</summary>
        <div className="mt-2 space-y-2 leading-relaxed">
          <p>
            Your best score and your last 10 results are stored on this device, inside your browser. Only you can see them, and
            nothing is sent to QuickForma or anyone else.
          </p>
          <p>
            They are not permanent and do not follow you. Clearing your browser data, playing in a private window, or switching to
            another browser or device will remove them or hide them.
          </p>
          <button
            type="button"
            onClick={onClear}
            className="underline text-slate-700 hover:text-rose-700 font-semibold"
          >
            {confirmClear ? 'Tap again to clear saved scores for every game' : 'Clear saved scores for every game'}
          </button>
        </div>
      </details>
    </div>
  );
};
