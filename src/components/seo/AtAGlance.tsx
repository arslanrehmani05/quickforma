import React from 'react';
import { Compass, ShieldCheck, Clock, Tag, Calendar, DollarSign, UserCheck } from 'lucide-react';
import { AtAGlanceData } from '../../types/seo';

interface AtAGlanceProps {
  data?: AtAGlanceData;
  /** Label overrides, e.g. game pages say "Focus" instead of "Category" and "Duration" instead of "Time Required". */
  labels?: Partial<Record<'category' | 'bestFor' | 'privacy' | 'time' | 'cost' | 'updated', string>>;
}

/** Shared "At a Glance" block for tool and game pages. Values wrap (never truncated) so they stay readable on phones. */
export const AtAGlance: React.FC<AtAGlanceProps> = ({ data, labels = {} }) => {
  if (!data) return null;

  const items = [
    { label: labels.category ?? 'Category', value: data.categoryLabel || 'Utility', icon: Tag },
    { label: labels.bestFor ?? 'Best For', value: data.bestFor || 'Freelancers & Businesses', icon: UserCheck },
    { label: labels.privacy ?? 'Privacy', value: data.privacy || 'Runs in your browser', icon: ShieldCheck },
    { label: labels.time ?? 'Time Required', value: data.timeRequired || 'Under 1 Minute', icon: Clock },
    { label: labels.cost ?? 'Cost', value: data.cost || 'Free', icon: DollarSign },
    { label: labels.updated ?? 'Updated', value: data.lastUpdated || '', icon: Calendar },
  ].filter((i) => i.value);

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <Compass className="w-5 h-5 text-indigo-600 shrink-0" />
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{data.heading || 'At a Glance'}</h2>
      </div>

      <dl className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <dt className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <Icon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                {item.label}
              </dt>
              <dd className="text-sm font-semibold text-slate-900 leading-snug break-words">{item.value}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
};
