import React from 'react';

export interface RateSource {
  label: string;
  url: string;
}

export interface RateSourceNoteProps {
  /** ISO date the default rates were last checked against the sources, e.g. '2026-12-03'. */
  checked: string;
  sources: RateSource[];
  /** Optional extra sentence, e.g. that rates are negotiated or vary by plan. */
  note?: string;
  /** Set false when the tool's fee rates are not editable fields; the note then says to check the source instead. */
  editable?: boolean;
}

const formatChecked = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[(m || 1) - 1]} ${d}, ${y}`;
};

/**
 * Shown under every tool whose defaults are a third party's published fees. The rate fields stay editable, so a stale
 * default is a starting point the visitor can correct, and this note says when the defaults were checked and where.
 */
export const RateSourceNote: React.FC<RateSourceNoteProps> = ({ checked, sources, note, editable = true }) => (
  <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
    Default rates checked on {formatChecked(checked)} against{' '}
    {sources.map((s, i) => (
      <React.Fragment key={s.url}>
        {i > 0 && (i === sources.length - 1 ? ' and ' : ', ')}
        <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-700">
          {s.label}
        </a>
      </React.Fragment>
    ))}
    . {editable ? 'Fees change, so you can edit the rates to match your own account.' : 'Fees change, so check the source before relying on a result.'}{note ? ` ${note}` : ''}
  </p>
);
