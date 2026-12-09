import React, { useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import { countPdfPages } from '../../utils/pdfPages';

type Row = { name: string; size: number; pages: number | null; note: string };

const fmtSize = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export const PdfPageCounter: React.FC = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setBusy(true);
    const out: Row[] = [];
    for (const file of Array.from(files)) {
      const res = await countPdfPages(new Uint8Array(await file.arrayBuffer()));
      out.push(res.ok
        ? { name: file.name, size: file.size, pages: res.pages, note: res.encrypted ? 'Password-protected; count read from the page tree' : '' }
        : { name: file.name, size: file.size, pages: null, note: res.reason === 'not-pdf' ? 'Not a PDF file' : res.reason === 'encrypted' ? 'Encrypted PDF: the page list cannot be read without the password' : 'No pages found; the file may be damaged' });
    }
    setRows(out);
    setBusy(false);
  };

  const total = rows.reduce((n, r) => n + (r.pages ?? 0), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">PDF Page Counter</h2>
            <p className="text-slate-600 text-sm">Count the pages in one or many PDFs. Files are read in your browser and never uploaded.</p>
          </div>
        </div>

        <div className="space-y-6">
          <label
            className="border-2 border-dashed border-slate-300 hover:border-indigo-600 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-50 hover:bg-indigo-50/50"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          >
            <Upload className="w-10 h-10 text-slate-400 mb-3" />
            <span className="text-sm font-bold text-slate-800">Choose or drop PDF files</span>
            <span className="text-xs text-slate-500 mt-1">Select several at once to get a combined total</span>
            <input type="file" accept="application/pdf,.pdf" multiple onChange={(e) => handleFiles(e.target.files)} className="hidden" />
          </label>

          {busy && <p className="text-sm text-slate-600">Reading files…</p>}

          {rows.length > 0 && !busy && (
            <div className="space-y-3">
              <div className="p-6 rounded-2xl bg-indigo-600 text-white flex justify-between items-center shadow-md gap-4">
                <div className="min-w-0">
                  <span className="text-xs text-indigo-200 font-bold block">{rows.length === 1 ? 'PDF file' : `${rows.length} PDF files`}</span>
                  <span className="text-base font-bold text-white break-all">{rows.length === 1 ? rows[0].name : 'Combined total'}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs text-indigo-200 font-bold block">Total pages</span>
                  <span className="text-3xl font-extrabold text-white">{total.toLocaleString('en-US')}</span>
                </div>
              </div>
              {(rows.length > 1 || rows.some((r) => r.note)) && (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs">
                      <tr><th className="text-left p-3">File</th><th className="text-right p-3">Size</th><th className="text-right p-3">Pages</th></tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i} className="border-t border-slate-100">
                          <td className="p-3 break-all">{r.name}{r.note && <span className="block text-xs text-amber-700">{r.note}</span>}</td>
                          <td className="p-3 text-right text-slate-600 whitespace-nowrap">{fmtSize(r.size)}</td>
                          <td className="p-3 text-right font-semibold">{r.pages ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
