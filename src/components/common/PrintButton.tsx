import React from 'react';
import { Printer } from 'lucide-react';

interface PrintButtonProps {
  /** The plain-text document to print (the same text the Copy button copies). */
  textToPrint: string;
  /** Used as the print job's title, which most browsers use as the default PDF file name. */
  documentTitle?: string;
  label?: string;
  className?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Prints only the generated document, not the surrounding page, by writing it into a hidden iframe.
 * In the browser's print dialog, "Save as PDF" turns it into a PDF file.
 */
export const PrintButton: React.FC<PrintButtonProps> = ({
  textToPrint,
  documentTitle = 'Document',
  label = 'Print / Save as PDF',
  className = '',
}) => {
  const handlePrint = () => {
    if (!textToPrint) return;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;
    if (!doc || !win) {
      iframe.remove();
      return;
    }
    doc.open();
    doc.write(
      `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(documentTitle)}</title>` +
        '<style>@page{size:letter;margin:0.9in}body{font-family:Georgia,"Times New Roman",serif;font-size:11.5pt;line-height:1.5;color:#000}' +
        'pre{white-space:pre-wrap;word-wrap:break-word;font:inherit;margin:0}</style></head>' +
        `<body><pre>${escapeHtml(textToPrint)}</pre></body></html>`,
    );
    doc.close();
    const cleanup = () => setTimeout(() => iframe.remove(), 500);
    win.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(() => {
      win.focus();
      win.print();
      // Some browsers do not fire afterprint for iframes; remove it after a minute regardless.
      setTimeout(() => iframe.isConnected && iframe.remove(), 60000);
    }, 50);
  };

  return (
    <button
      type="button"
      onClick={handlePrint}
      disabled={!textToPrint}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 ${className}`}
    >
      <Printer className="w-4 h-4" aria-hidden="true" />
      {label}
    </button>
  );
};
