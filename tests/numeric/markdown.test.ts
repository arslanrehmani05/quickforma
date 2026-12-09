import { describe, it, expect } from 'vitest';
import { markdownToHtml as md } from '../../src/utils/markdown';

describe('markdown to HTML', () => {
  it('headings, paragraphs and inline formatting', () => {
    expect(md('# Title')).toBe('<h1>Title</h1>');
    expect(md('Title\n=====')).toBe('<h1>Title</h1>');
    expect(md('Sub\n---')).toBe('<h2>Sub</h2>');
    expect(md('Hello **bold** and *italic* and ~~gone~~ and `x < y`')).toBe('<p>Hello <strong>bold</strong> and <em>italic</em> and <del>gone</del> and <code>x &lt; y</code></p>');
    expect(md('one\ntwo\n\nthree')).toBe('<p>one\ntwo</p>\n<p>three</p>');
    expect(md('line  \nbreak')).toBe('<p>line<br>\nbreak</p>');
  });
  it('links, images and safe URLs', () => {
    expect(md('[QuickForma](https://www.quickforma.com "Home")')).toBe('<p><a href="https://www.quickforma.com" title="Home">QuickForma</a></p>');
    expect(md('![logo](/logo.png)')).toBe('<p><img src="/logo.png" alt="logo"></p>');
    expect(md('[x](javascript:alert(1))')).not.toContain('javascript:');
    expect(md('<script>alert(1)</script>')).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>');
  });
  it('lists, nested lists and task lists', () => {
    expect(md('- a\n- b')).toBe('<ul>\n<li>a</li>\n<li>b</li>\n</ul>');
    expect(md('3. c\n4. d')).toBe('<ol start="3">\n<li>c</li>\n<li>d</li>\n</ol>');
    expect(md('- a\n  - a1\n- b')).toBe('<ul>\n<li>a\n<ul>\n<li>a1</li>\n</ul>\n</li>\n<li>b</li>\n</ul>');
    expect(md('- [x] done\n- [ ] todo')).toContain('<input type="checkbox" disabled checked> done');
  });
  it('code blocks, quotes, rules and tables', () => {
    expect(md('```js\nconst a = 1 < 2;\n```')).toBe('<pre><code class="language-js">const a = 1 &lt; 2;</code></pre>');
    expect(md('> quoted **text**')).toBe('<blockquote>\n<p>quoted <strong>text</strong></p>\n</blockquote>');
    expect(md('---')).toBe('<hr>');
    const t = md('| Name | Qty |\n|:-----|----:|\n| Pen | 2 |');
    expect(t).toContain('<th style="text-align:left">Name</th>');
    expect(t).toContain('<td style="text-align:right">2</td>');
  });
});
