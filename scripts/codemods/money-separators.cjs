/**
 * Codemod: on-screen amounts written as  $ + {x.toFixed(2)}  get thousands separators via fmt(x) from src/utils/formatNumber.ts.
 * Two safe shapes only:
 *   1. JSX text ending in "$" immediately followed by the JSX expression {<expr>.toFixed(2)}
 *   2. a template literal whose head ends in "$" and whose first span is <expr>.toFixed(2), when the template is the direct value of a JSX attribute or JSX expression
 * Anything inside functions that build exported text (CSV, copy, download) is not a direct JSX value and is left alone.
 * Usage: node money-separators.cjs files... [--write]
 */
const ts = require('typescript'); const fs = require('node:fs'); const path = require('node:path');
const write = process.argv.includes('--write'); const files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let total = 0; let touched = 0;
const isFixed2 = (e) => e && ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && e.expression.name.getText() === 'toFixed' && e.arguments.length === 1 && ['2', '0'].includes(e.arguments[0].getText());
const fmtCall = (e) => { const d = e.arguments[0].getText(); return `fmt(${e.expression.expression.getText()}${d === '2' ? '' : ', ' + d})`; };
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX); const edits = [];
  const visit = (n) => {
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) {
      const kids = n.children;
      for (let i = 0; i < kids.length - 1; i++) {
        const a = kids[i]; const b = kids[i + 1];
        if (ts.isJsxText(a) && /\$$/.test(a.getText()) && ts.isJsxExpression(b) && isFixed2(b.expression)) edits.push([b.expression.getStart(), b.expression.getEnd(), fmtCall(b.expression)]);
      }
    }
    if (ts.isTemplateExpression(n) && /\$$/.test(n.head.text) && n.templateSpans.length && isFixed2(n.templateSpans[0].expression) && n.parent && (ts.isJsxExpression(n.parent))) {
      const sp = n.templateSpans[0].expression; edits.push([sp.getStart(), sp.getEnd(), fmtCall(sp)]);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf); if (!edits.length) continue; total += edits.length; touched++;
  if (write) {
    let out = text; for (const [s, e, r] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, s) + r + out.slice(e);
    const rel = path.relative(path.dirname(f), path.resolve(__dirname, '../../src/utils/formatNumber')).replace(/\\/g, '/');
    const imp = `import { fmt } from '${rel.startsWith('.') ? rel : './' + rel}';`;
    if (!out.includes("utils/formatNumber'")) { const lines = out.split('\n'); const idx = lines.reduce((m, l, i) => (/^import\s/.test(l) || /^} from /.test(l) ? i : m), 0); lines.splice(idx + 1, 0, imp); out = lines.join('\n'); }
    fs.writeFileSync(f, out);
  }
}
console.log(`${write ? 'converted' : 'would convert'} ${total} amounts in ${touched} files`);
