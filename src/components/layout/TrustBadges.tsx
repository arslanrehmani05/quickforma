import React, { useState, useRef, useEffect } from 'react';
import { Shield, Lock, Cpu, Info } from 'lucide-react';

interface TrustBadgeItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  title: string;
  description: string;
}

interface TrustBadgesProps {
  className?: string;
  executionLabel?: 'Calculation' | 'Execution';
}

export const TrustBadges: React.FC<TrustBadgesProps> = ({
  className = '',
  executionLabel = 'Calculation',
}) => {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close tooltip when clicking or tapping outside, or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveTooltip(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveTooltip(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const badges: TrustBadgeItem[] = [
    {
      id: 'private',
      icon: <Shield className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
      label: 'Runs in Your Browser',
      title: 'What does "runs in your browser" mean?',
      description:
        'Calculations happen on your own computer or phone. The numbers and text you enter are not sent to our servers or saved. Our analytics counts page visits, not what you type.',
    },
    {
      id: 'no-uploads',
      icon: <Lock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />,
      label: 'No File Uploads',
      title: 'What does "no file uploads" mean?',
      description:
        'Files you open in a tool, such as images or PDFs, are processed on your device and never uploaded to a server.',
    },
    {
      id: 'speed',
      icon: <Cpu className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
      label: `Instant ${executionLabel}`,
      title: 'Why are results instant?',
      description:
        'Results update as you type. Your device does the work, so there is no waiting for a server to respond.',
    },
  ];

  return (
    <div
      ref={containerRef}
      className={`flex flex-wrap items-center justify-center gap-3 text-xs text-slate-700 pt-2 font-medium ${className}`}
    >
      {badges.map((badge) => {
        const isOpen = activeTooltip === badge.id;
        return (
          <div
            key={badge.id}
            className="relative inline-block"
            onMouseEnter={() => setActiveTooltip(badge.id)}
            onMouseLeave={() => setActiveTooltip(null)}
          >
            <button
              type="button"
              onClick={() => setActiveTooltip(isOpen ? null : badge.id)}
              aria-expanded={isOpen}
              aria-label={`${badge.label}: Click or hover for explanation`}
              className="flex items-center gap-1.5 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-xs cursor-pointer select-none transition-all hover:border-slate-300 hover:bg-slate-50/80 active:scale-95 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {badge.icon}
              <span>{badge.label}</span>
              <Info className="w-3 h-3 text-slate-400 opacity-60 hover:opacity-100 transition-opacity ml-0.5 shrink-0" />
            </button>

            {/* Hover & Touch Tooltip Explanation Card */}
            {isOpen && (
              <div
                role="tooltip"
                className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 sm:w-72 max-w-[calc(100vw-2rem)] p-3 bg-slate-900 text-white rounded-xl shadow-xl text-left text-xs leading-relaxed z-50 border border-slate-800 pointer-events-auto"
              >
                <div className="flex items-center gap-1.5 font-bold text-slate-100 mb-1 text-[11px] sm:text-xs">
                  {badge.icon}
                  <span>{badge.title}</span>
                </div>
                <p className="text-slate-300 text-[11px] sm:text-xs leading-relaxed">
                  {badge.description}
                </p>

                {/* Downward Arrow */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
