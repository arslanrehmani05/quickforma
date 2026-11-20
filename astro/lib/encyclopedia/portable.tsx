/**
 * Portable Text rendering for Encyclopedia sections, ported from src/pages/EncyclopediaEntryPage.tsx
 * (same markup and classes, so articles look identical). Differences from the legacy file:
 *  - deterministic block keys (the legacy normalisers used Date.now(), which would make repeated builds differ)
 *  - no data fetching; pure server-side rendering, no hydration
 */
import React from 'react';
import { PortableText } from '@portabletext/react';

export const stripMarkdownFormatting = (text: string): string =>
  !text ? '' : text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\*\*/g, '').trim();

const cell = (align: any) => ({ textAlign: align as any });

const makeComponents = (dark: boolean): any => ({
  block: {
    h1: ({ children }: any) => <h1 className={dark ? 'text-xl font-bold text-white mt-4 mb-2 tracking-tight' : 'text-2xl sm:text-3xl font-extrabold text-slate-900 mt-6 mb-3 tracking-tight'}>{children}</h1>,
    h2: ({ children }: any) => <h2 className={dark ? 'text-lg font-bold text-white mt-4 mb-2 tracking-tight' : 'text-xl sm:text-2xl font-bold text-slate-900 mt-6 mb-3 tracking-tight'}>{children}</h2>,
    h3: ({ children }: any) => <h3 className={dark ? 'text-base font-bold text-amber-400 mt-3 mb-1.5 tracking-tight' : 'text-lg font-bold text-slate-900 mt-5 mb-2 tracking-tight'}>{children}</h3>,
    h4: ({ children }: any) => <h4 className={dark ? 'text-sm font-semibold text-slate-200 mt-2 mb-1' : 'text-base font-semibold text-slate-800 mt-4 mb-1.5'}>{children}</h4>,
    normal: ({ children }: any) => <p className={dark ? 'mb-2 last:mb-0 text-slate-200 leading-relaxed font-mono text-xs sm:text-sm' : 'mb-3 last:mb-0 text-slate-700 leading-relaxed'}>{children}</p>,
    blockquote: ({ children }: any) => <blockquote className={dark ? 'border-l-4 border-amber-400 pl-4 py-1.5 italic text-slate-300 my-3 bg-slate-800/60 rounded-r-lg font-mono text-xs sm:text-sm' : 'border-l-4 border-indigo-500 pl-4 py-1.5 italic text-slate-600 my-4 bg-slate-50 rounded-r-lg'}>{children}</blockquote>,
  },
  list: {
    bullet: ({ children }: any) => <ul className={dark ? 'list-disc pl-5 my-2 space-y-1 text-slate-200 font-mono text-xs sm:text-sm' : 'list-disc pl-5 my-3 space-y-1.5 text-slate-700'}>{children}</ul>,
    number: ({ children }: any) => <ol className={dark ? 'list-decimal pl-5 my-2 space-y-1 text-slate-200 font-mono text-xs sm:text-sm' : 'list-decimal pl-5 my-3 space-y-1.5 text-slate-700'}>{children}</ol>,
  },
  listItem: {
    bullet: ({ children }: any) => <li className={dark ? 'leading-relaxed text-slate-200' : 'leading-relaxed'}>{children}</li>,
    number: ({ children }: any) => <li className={dark ? 'leading-relaxed text-slate-200 whitespace-pre-line' : 'leading-relaxed whitespace-pre-line'}>{children}</li>,
  },
  marks: {
    strong: ({ children }: any) => <strong className={dark ? 'font-bold text-white tracking-wide' : 'font-bold text-slate-900'}>{children}</strong>,
    em: ({ children }: any) => <em className={dark ? 'italic text-slate-300' : 'italic text-slate-800'}>{children}</em>,
    code: ({ children }: any) => <code className={dark ? 'bg-slate-800/90 text-amber-300 px-1.5 py-0.5 rounded text-xs font-mono border border-slate-700' : 'bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono text-indigo-600'}>{children}</code>,
    link: ({ value, children }: any) => <a href={value?.href} target="_blank" rel="noopener noreferrer" className={dark ? 'text-amber-400 underline hover:text-amber-300 font-medium' : 'text-indigo-600 underline hover:text-indigo-800 font-medium'}>{children}</a>,
  },
  types: {
    table: ({ value }: any) => {
      if (!value || !value.rows) return null;
      const headers: string[] = value.headers || []; const alignments: string[] = value.alignments || []; const rows: string[][] = value.rows || [];
      return (
        <div className={dark ? 'my-6 overflow-x-auto rounded-2xl border border-slate-800 shadow-xs bg-slate-900 font-mono' : 'my-6 overflow-x-auto rounded-2xl border border-slate-200 shadow-xs bg-white'}>
          <table className={dark ? 'min-w-full divide-y divide-slate-800 text-xs sm:text-sm' : 'min-w-full divide-y divide-slate-200 text-xs sm:text-sm'}>
            {headers.length > 0 && (
              <thead className={dark ? 'bg-slate-800/80 text-amber-400 font-bold' : 'bg-slate-50 text-slate-900 font-bold'}>
                <tr>{headers.map((h, i) => <th key={i} className={dark ? 'px-4 py-3 border-b border-slate-800 uppercase tracking-wider text-[11px]' : 'px-4 py-3 border-b border-slate-200 uppercase tracking-wider text-[11px]'} style={cell(alignments[i] || 'left')}>{h}</th>)}</tr>
              </thead>
            )}
            <tbody className={dark ? 'divide-y divide-slate-800/60 bg-slate-900' : 'divide-y divide-slate-100 bg-white'}>
              {rows.map((row, r) => (
                <tr key={r} className={dark ? (r % 2 === 0 ? 'bg-slate-900' : 'bg-slate-800/30') : (r % 2 === 0 ? 'bg-white hover:bg-slate-50/50' : 'bg-slate-50/40 hover:bg-slate-50')}>
                  {row.map((c, i) => <td key={i} className={dark ? 'px-4 py-2.5 text-slate-200 font-medium whitespace-pre-wrap' : 'px-4 py-2.5 text-slate-700 font-medium whitespace-pre-wrap'} style={cell(alignments[i] || 'left')}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    },
  },
});

export const lightComponents = makeComponents(false);
export const darkComponents = makeComponents(true);

const text = (b: any): string => (b?.children ?? []).map((c: any) => c?.text || '').join('');

function normalizeStepListBlocks(blocks: any[]): any[] {
  const out: any[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const cur = blocks[i]; const next = blocks[i + 1];
    if (cur?.listItem === 'number' && next && !next.listItem && next._type === 'block' && Array.isArray(next.children)) {
      const raw = text(next);
      const cont = /^\s{2,}/.test(raw) || (i + 2 < blocks.length && blocks[i + 2]?.listItem === 'number');
      if (cont) {
        out.push({ ...cur, children: [...(cur.children || []), { _type: 'span', _key: `span_sub_${cur._key ?? i}_${i}`, text: `\n${raw.replace(/^\s+/, '')}`, marks: [] }] });
        i++;
        continue;
      }
    }
    out.push(cur);
  }
  return out;
}

function normalizeTableBlocks(blocks: any[]): any[] {
  const out: any[] = [];
  let i = 0;
  while (i < blocks.length) {
    const cur = blocks[i]; const raw = text(cur).trim();
    if (cur?._type === 'block' && raw.startsWith('|') && raw.endsWith('|')) {
      const lines: string[] = []; let j = i;
      while (j < blocks.length) { const t = text(blocks[j]).trim(); if (blocks[j]?._type === 'block' && t.startsWith('|') && t.endsWith('|')) { lines.push(t); j++; } else break; }
      if (lines.length >= 2) {
        const headers = lines[0].slice(1, -1).split('|').map((c) => stripMarkdownFormatting(c.trim()));
        let start = 1; let alignments: string[] = [];
        if (/^\|[\s:-|-]+\|$/.test(lines[1])) {
          start = 2;
          alignments = lines[1].slice(1, -1).split('|').map((c) => { const x = c.trim(); return x.startsWith(':') && x.endsWith(':') ? 'center' : x.endsWith(':') ? 'right' : 'left'; });
        }
        const rows = lines.slice(start).map((l) => l.slice(1, -1).split('|').map((c) => stripMarkdownFormatting(c.trim())));
        out.push({ _type: 'table', _key: `table_${cur._key ?? i}_${i}`, headers, alignments, rows });
        i = j;
        continue;
      }
    }
    out.push(cur);
    i++;
  }
  return out;
}

export const normalizeBlocks = (blocks: any[]): any[] => (Array.isArray(blocks) && blocks.length ? normalizeTableBlocks(normalizeStepListBlocks(blocks)) : blocks);

export const Portable: React.FC<{ value: any[]; dark?: boolean }> = ({ value, dark }) => <PortableText value={normalizeBlocks(value)} components={dark ? darkComponents : lightComponents} />;
