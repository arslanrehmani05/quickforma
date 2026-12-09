/**
 * Counts the pages in a PDF without a PDF library.
 * Modern PDFs (1.5+) often keep their page tree inside compressed object streams, so a plain text search finds
 * nothing. This inflates every FlateDecode stream it can, then reads the page tree's /Count (the root Pages node
 * has the largest count). If no page tree count is found it falls back to counting /Type /Page objects.
 */
export type PdfPageResult =
  | { ok: true; pages: number; method: 'page-tree' | 'page-objects'; encrypted: boolean }
  | { ok: false; reason: 'not-pdf' | 'no-pages' | 'encrypted' };

const latin1 = (bytes: Uint8Array) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return s;
};

async function inflate(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    const ds = new DecompressionStream('deflate');
    const writer = ds.writable.getWriter();
    writer.write(bytes as Uint8Array<ArrayBuffer>).catch(() => {});
    writer.close().catch(() => {});
    const chunks: Uint8Array[] = [];
    const reader = ds.readable.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
    let o = 0;
    for (const c of chunks) { out.set(c, o); o += c.length; }
    return out;
  } catch {
    return null;
  }
}

export function pagesFromText(text: string): { pages: number; method: 'page-tree' | 'page-objects' } | null {
  // Page tree nodes are the only dictionaries with both /Kids and /Count (outline items have /Count but no /Kids).
  let best = 0;
  const kids = /\/Kids\s*\[/g;
  let m: RegExpExecArray | null;
  while ((m = kids.exec(text))) {
    const start = text.lastIndexOf('<<', m.index);
    const end = text.indexOf('>>', text.indexOf(']', m.index));
    const dict = text.slice(Math.max(0, start), end < 0 ? m.index + 400 : end);
    const c = /\/Count\s+(\d+)/.exec(dict);
    if (c) best = Math.max(best, Number(c[1]));
  }
  if (best > 0) return { pages: best, method: 'page-tree' };
  const objs = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g);
  return objs ? { pages: objs.length, method: 'page-objects' } : null;
}

export async function countPdfPages(bytes: Uint8Array): Promise<PdfPageResult> {
  const raw = latin1(bytes);
  if (!raw.slice(0, 1024).includes('%PDF-')) return { ok: false, reason: 'not-pdf' };
  const encrypted = /\/Encrypt\s/.test(raw);
  const parts = [raw];
  const streamRe = /stream\r?\n/g;
  let m: RegExpExecArray | null;
  while ((m = streamRe.exec(raw))) {
    const dictStart = raw.lastIndexOf('<<', m.index);
    const dict = raw.slice(dictStart, m.index);
    const dataStart = m.index + m[0].length;
    const end = raw.indexOf('endstream', dataStart);
    if (end < 0) break;
    streamRe.lastIndex = end;
    // Only object streams and uncompressed-type streams can hold the page tree; images and fonts are skipped.
    if (!/\/FlateDecode/.test(dict) || /\/Subtype\s*\/(Image|Type1C|CIDFontType0C|OpenType)|\/Length1|\/Width/.test(dict)) continue;
    let dataEnd = end;
    while (dataEnd > dataStart && (bytes[dataEnd - 1] === 10 || bytes[dataEnd - 1] === 13)) dataEnd--;
    // The end-of-line before "endstream" is usually not stream data, but the checksum's last byte can be 0x0A/0x0D, so retry untrimmed.
    const out = (await inflate(bytes.subarray(dataStart, dataEnd))) ?? (dataEnd < end ? await inflate(bytes.subarray(dataStart, end)) : null);
    if (out) parts.push(latin1(out));
  }
  const found = pagesFromText(parts.join('\n'));
  if (found) return { ok: true, ...found, encrypted };
  return { ok: false, reason: encrypted ? 'encrypted' : 'no-pages' };
}
