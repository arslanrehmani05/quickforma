import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface GameTopBarProps {
  onBack?: () => void;
  icon: React.ReactNode;
  label: string;
}

/** Shared top bar for every Mind Suite game: back link on the left, the game's skill label on the right. Wraps on phones. */
export const GameTopBar: React.FC<GameTopBarProps> = ({ onBack, icon, label }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-2 min-h-11 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
    >
      <ArrowLeft className="w-4 h-4" />
      All games
    </button>
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold">
      {icon}
      {label}
    </span>
  </div>
);
