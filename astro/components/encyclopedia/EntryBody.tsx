import React from 'react';
import { BookOpen, ChevronRight, Calculator, Sparkles, CheckCircle2, AlertCircle, HelpCircle, Link2 } from 'lucide-react';
import { Portable, stripMarkdownFormatting } from '../../lib/encyclopedia/portable';
import type { EncyclopediaEntry } from '../../lib/encyclopedia/types';

export interface LinkedTool { id: string; name: string; description: string }

const card = 'bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4';
const h2 = 'text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2';
const prose = 'prose prose-slate max-w-none text-slate-700 text-sm leading-relaxed space-y-4';

/** 2027-03-03 -> March 3, 2027 (US format, no time zone shift). */
export const formatReviewDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Server-rendered article body (no hydration). Navigation uses real links; legacy used click handlers. */
export const EntryBody: React.FC<{ entry: EncyclopediaEntry; tools: LinkedTool[]; toc: { id: string; label: string }[] }> = ({ entry, tools, toc }) => {
  const primary = tools[0];
  const cats = entry.categories.length ? entry.categories : entry.category ? [entry.category] : [];
  return (
    <div className="space-y-10 py-4 max-w-4xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-2">
          {cats.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {cats.map((c) => <a key={c.slug} href={`/encyclopedia/category/${c.slug}`} className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wider hover:bg-indigo-100 transition-colors">{c.name}</a>)}
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">{entry.title}</h1>
          {(entry.author || (entry.reviewedBy && entry.reviewedOn)) && (
            <p className="text-xs text-slate-600 pt-1" data-testid="entry-byline">
              {entry.author && <span>Written by <span className="font-semibold text-slate-800">{entry.author}</span></span>}
              {entry.author && entry.reviewedBy && entry.reviewedOn && <span aria-hidden="true"> · </span>}
              {entry.reviewedBy && entry.reviewedOn && <span>Reviewed by <span className="font-semibold text-slate-800">{entry.reviewedBy}</span> on <time dateTime={entry.reviewedOn}>{formatReviewDate(entry.reviewedOn)}</time></span>}
            </p>
          )}
          {entry.synonyms.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 pt-1">
              <span className="font-semibold text-slate-500">Also known as:</span>
              {entry.synonyms.map((s, i) => <span key={i} className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">{s}</span>)}
            </div>
          )}
        </div>
        <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100/80 space-y-2">
          <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold uppercase tracking-wider"><BookOpen className="w-4 h-4" /> Direct Definition</div>
          <p className="text-slate-800 font-medium text-base sm:text-lg leading-relaxed">{entry.shortDefinition}</p>
        </div>
        {primary && (
          <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1"><Sparkles className="w-3 h-3" /> Dedicated Calculator Available</span>
              <h3 className="text-sm font-bold text-white">{primary.name}</h3>
              <p className="text-xs text-slate-300 line-clamp-1">{primary.description}</p>
            </div>
            <a href={`/tools/${primary.id}`} className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 font-bold text-xs shadow-md transition-all flex items-center gap-1.5 shrink-0"><Calculator className="w-4 h-4" /> Calculate with QuickForma</a>
          </div>
        )}
        {toc.length > 1 && (
          <nav aria-label="On this page" className="text-xs">
            <p className="font-bold text-slate-500 uppercase tracking-wider mb-2">On this page</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">{toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="text-indigo-600 hover:underline font-semibold">{t.label}</a></li>)}</ul>
          </nav>
        )}
      </div>

      <div className="space-y-8">
        {entry.simpleExplanation.length > 0 && <section id="what-is" className={card}><h2 className={h2}><BookOpen className="w-5 h-5 text-indigo-600" />What Is {entry.title}?</h2><div className={prose}><Portable value={entry.simpleExplanation} /></div></section>}
        {entry.howItWorks.length > 0 && <section id="how-it-works" className={card}><h2 className={h2}><CheckCircle2 className="w-5 h-5 text-emerald-600" />How It Works</h2><div className={prose}><Portable value={entry.howItWorks} /></div></section>}
        {entry.formulaMethod.length > 0 && <section id="formula" className={card}><h2 className={h2}><Calculator className="w-5 h-5 text-indigo-600" />Formula &amp; Calculation Method</h2><div className="prose prose-invert max-w-none p-5 rounded-2xl bg-slate-900 text-slate-100 font-mono text-sm overflow-x-auto leading-relaxed border border-slate-800 space-y-4 [&_p]:mb-3 [&_p:last-child]:mb-0"><Portable value={entry.formulaMethod} dark /></div></section>}
        {entry.workedExample.length > 0 && <section id="worked-example" className={card}><h2 className={h2}><Sparkles className="w-5 h-5 text-amber-500" />Worked Example</h2><div className={prose + ' bg-amber-50/40 p-5 rounded-2xl border border-amber-100'}><Portable value={entry.workedExample} /></div></section>}
        {entry.interpretation.length > 0 && <section id="interpretation" className={card}><h2 className={h2}>How to Interpret Results</h2><div className={prose}><Portable value={entry.interpretation} /></div></section>}
        {entry.realWorldApplications.length > 0 && <section id="applications" className={card}><h2 className={h2}>Real-World Applications</h2><div className={prose}><Portable value={entry.realWorldApplications} /></div></section>}
        {entry.commonMistakes.length > 0 && <section id="common-mistakes" className={card}><h2 className={h2 + ' text-rose-700'}><AlertCircle className="w-5 h-5" />Common Mistakes &amp; Misconceptions</h2><div className={prose + ' bg-rose-50/40 p-5 rounded-2xl border border-rose-100'}><Portable value={entry.commonMistakes} /></div></section>}
        {entry.faqs.length > 0 && (
          <section id="faq" className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <h2 className={h2}><HelpCircle className="w-5 h-5 text-indigo-600" />Frequently Asked Questions</h2>
            <div className="space-y-4 divide-y divide-slate-100">
              {entry.faqs.map((f, i) => (
                <div key={i} className={i > 0 ? 'pt-4 space-y-1.5' : 'space-y-1.5'}>
                  <h3 className="text-sm font-bold text-slate-900">{stripMarkdownFormatting(f.question)}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{stripMarkdownFormatting(f.answer)}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        {entry.sources.length > 0 && (
          <section id="sources" className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
            <h2 className={h2}><Link2 className="w-5 h-5 text-indigo-600" />Sources</h2>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700">
              {entry.sources.map((src, i) => (
                <li key={i}>
                  <a href={src.url} rel="noopener noreferrer" className="text-indigo-700 hover:underline font-semibold">{src.title}</a>
                  {src.publisher && <span className="text-slate-600"> ({src.publisher})</span>}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      <div className="space-y-8 pt-4">
        {entry.relatedConcepts.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Related Encyclopedia Concepts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {entry.relatedConcepts.map((r) => (
                <a key={r._id} href={`/encyclopedia/${r.slug}`} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-200 hover:shadow-xs transition-all text-left group block">
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{r.title}</h4>
                  {r.shortDefinition && <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-normal">{r.shortDefinition}</p>}
                </a>
              ))}
            </div>
          </div>
        )}
        {tools.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Connected QuickForma Calculators</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tools.map((t) => (
                <a key={t.id} href={`/tools/${t.id}`} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-200 hover:shadow-xs transition-all text-left flex items-center justify-between group">
                  <div className="space-y-0.5 pr-2">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase">Calculator</span>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{t.name}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{t.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-600 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
