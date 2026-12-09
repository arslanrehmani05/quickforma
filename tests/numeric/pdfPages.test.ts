import { describe, it, expect } from 'vitest';
import { deflateSync } from 'node:zlib';
import { countPdfPages, pagesFromText } from '../../src/utils/pdfPages';

const enc = (s: string) => new Uint8Array(Buffer.from(s, 'latin1'));

describe('PDF page counter', () => {
  it('reads the page tree count from a plain PDF', async () => {
    const pdf = '%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R 4 0 R 5 0 R] /Count 3 >> endobj\n'
      + '3 0 obj << /Type /Page /Parent 2 0 R >> endobj 4 0 obj << /Type /Page /Parent 2 0 R >> endobj 5 0 obj << /Type /Page /Parent 2 0 R >> endobj\n%%EOF';
    expect(await countPdfPages(enc(pdf))).toEqual({ ok: true, pages: 3, method: 'page-tree', encrypted: false });
  });

  it('uses the root count in a nested page tree, not a child node or outline count', () => {
    const t = '<< /Type /Pages /Kids [2 0 R 3 0 R] /Count 250 >> << /Type /Pages /Parent 1 0 R /Kids [4 0 R] /Count 100 >> << /Type /Outlines /Count 12 /First 9 0 R >>';
    expect(pagesFromText(t)).toEqual({ pages: 250, method: 'page-tree' });
  });

  it('finds the page tree inside a compressed object stream', async () => {
    const body = deflateSync(Buffer.from('<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >> << /Type /Page /Parent 2 0 R >> << /Type /Page /Parent 2 0 R >>', 'latin1'));
    const head = Buffer.from(`%PDF-1.7\n5 0 obj << /Type /ObjStm /N 3 /First 10 /Filter /FlateDecode /Length ${body.length} >>\nstream\n`, 'latin1');
    const tail = Buffer.from('\nendstream\nendobj\n%%EOF', 'latin1');
    const res = await countPdfPages(new Uint8Array(Buffer.concat([head, body, tail])));
    expect(res).toEqual({ ok: true, pages: 2, method: 'page-tree', encrypted: false });
  });

  it('rejects files that are not PDFs', async () => {
    expect(await countPdfPages(enc('hello world'))).toEqual({ ok: false, reason: 'not-pdf' });
  });
});
