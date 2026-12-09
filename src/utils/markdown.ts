/**
 * Small, dependency-free Markdown to HTML converter covering CommonMark basics plus the common GitHub additions:
 * headings (# and underline), paragraphs, line breaks (two trailing spaces), bold, italic, strikethrough, inline code,
 * fenced code blocks with a language class, block quotes, ordered and unordered lists (with nesting by indentation),
 * task list items, links, images, autolinks, horizontal rules and pipe tables with alignment.
 * Input text is HTML-escaped first, so the output never contains markup the author did not write in Markdown.
 */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeUrl = (u: string) => (/^\s*(javascript|vbscript|data):/i.test(u) ? '#' : u);

export function inline(text: string): string {
  const codes: string[] = [];
  let s = esc(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, alt, url, title) => `<img src="${safeUrl(url)}" alt="${alt}"${title ? ` title="${title}"` : ''}>`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, label, url, title) => `<a href="${safeUrl(url)}"${title ? ` title="${title}"` : ''}>${label}</a>`)
    .replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, '<a href="$1">$1</a>')
    .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '<strong>$2</strong>')
    .replace(/(\*|_)(?=\S)([\s\S]*?\S)\1/g, '<em>$2</em>')
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>')
    .replace(/ {2,}\n/g, '<br>\n');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
}

function table(lines: string[]): string | null {
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  if (lines.length < 2 || !/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(lines[1])) return null;
  const head = cells(lines[0]);
  const align = cells(lines[1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : ''));
  const td = (tag: string, c: string, i: number) => `<${tag}${align[i] ? ` style="text-align:${align[i]}"` : ''}>${inline(c)}</${tag}>`;
  const body = lines.slice(2).map((l) => `<tr>${cells(l).map((c, i) => td('td', c, i)).join('')}</tr>`).join('\n');
  return `<table>\n<thead><tr>${head.map((c, i) => td('th', c, i)).join('')}</tr></thead>\n<tbody>\n${body}\n</tbody>\n</table>`;
}

function list(lines: string[]): string {
  // lines are list lines (with their indentation); nested lists are lines indented 2+ spaces deeper.
  const indent = (l: string) => l.match(/^\s*/)![0].length;
  const base = indent(lines[0]);
  const ordered = /^\s*\d+[.)]\s/.test(lines[0]);
  const items: string[][] = [];
  for (const l of lines) {
    if (indent(l) <= base + 1 && /^\s*(?:[-*+]|\d+[.)])\s/.test(l)) items.push([l]);
    else if (items.length) items[items.length - 1].push(l);
  }
  const start = ordered ? Number(lines[0].trim().match(/^\d+/)![0]) : 1;
  const lis = items.map(([first, ...rest]) => {
    let text = first.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '');
    let check = '';
    const t = /^\[( |x|X)\]\s+/.exec(text);
    if (t) { check = `<input type="checkbox" disabled${t[1] !== ' ' ? ' checked' : ''}> `; text = text.slice(t[0].length); }
    const nested = rest.filter((l) => /^\s*(?:[-*+]|\d+[.)])\s/.test(l));
    const cont = rest.filter((l) => !/^\s*(?:[-*+]|\d+[.)])\s/.test(l)).map((l) => l.trim()).join(' ');
    return `<li>${check}${inline(cont ? `${text} ${cont}` : text)}${nested.length ? '\n' + list(nested) + '\n' : ''}</li>`;
  });
  return ordered ? `<ol${start !== 1 ? ` start="${start}"` : ''}>\n${lis.join('\n')}\n</ol>` : `<ul>\n${lis.join('\n')}\n</ul>`;
}

export function markdownToHtml(md: string): string {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  let i = 0;
  const isList = (l: string) => /^\s*(?:[-*+]|\d+[.)])\s+/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    const fence = /^\s*(```|~~~)\s*([\w+-]*)/.exec(l);
    if (fence) {
      const body: string[] = []; i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++]);
      i++;
      out.push(`<pre><code${fence[2] ? ` class="language-${fence[2]}"` : ''}>${esc(body.join('\n'))}</code></pre>`);
      continue;
    }
    const h = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(l);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(l)) {
      const q: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote>\n${markdownToHtml(q.join('\n'))}\n</blockquote>`);
      continue;
    }
    if (l.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const t: string[] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) t.push(lines[i++]);
      const html = table(t);
      if (html) { out.push(html); continue; }
      i -= t.length;
    }
    if (isList(l)) {
      const block: string[] = [];
      while (i < lines.length && (isList(lines[i]) || (lines[i].trim() && /^\s{2,}/.test(lines[i])))) block.push(lines[i++]);
      out.push(list(block));
      continue;
    }
    // paragraph (a line followed by === or --- is a heading)
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*>|\s*```|\s*~~~)/.test(lines[i]) && !isList(lines[i])) {
      if (para.length === 0 && i + 1 < lines.length && /^\s*(=+|-+)\s*$/.test(lines[i + 1])) break;
      para.push(lines[i++]);
    }
    if (para.length === 0) {
      const level = /^\s*=/.test(lines[i + 1]) ? 1 : 2;
      out.push(`<h${level}>${inline(lines[i].trim())}</h${level}>`);
      i += 2;
      continue;
    }
    out.push(`<p>${inline(para.join('\n'))}</p>`);
  }
  return out.join('\n');
}
