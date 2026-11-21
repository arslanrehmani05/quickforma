// Classifies every `onChange` JSX attribute under <root>/src with the TypeScript compiler API (no regex guessing).
// Usage: node analyze_onchange.cjs <repo-root> [--json out.json]
const ts = require(require.resolve('typescript', { paths: [process.argv[2]] }));
const fs = require('node:fs'); const path = require('node:path');
const root = path.resolve(process.argv[2]);
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.tsx$/.test(e.name) && !/\.test\./.test(e.name)) o.push(p); } return o; };
const files = walk(path.join(root, 'src'));
const EVENT_USE = new Set(['target', 'currentTarget', 'preventDefault', 'stopPropagation', 'persist', 'nativeEvent', 'key']);
const rows = [];
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (n) => {
    if (ts.isJsxAttribute(n) && n.name.getText() === 'onChange' && n.initializer && ts.isJsxExpression(n.initializer) && n.initializer.expression) {
      const el = n.parent.parent; const tag = (ts.isJsxOpeningElement(el) || ts.isJsxSelfClosingElement(el)) ? el.tagName.getText() : '?';
      const ex = n.initializer.expression; let kind = 'reference', param = null, usesEventProps = false, usesBare = false;
      if (ts.isArrowFunction(ex) || ts.isFunctionExpression(ex)) {
        const p = ex.parameters[0]; param = p ? p.name.getText() : null; kind = param ? 'inline' : 'inline-noparam';
        if (param) { const scan = (m) => { if (ts.isPropertyAccessExpression(m) && m.expression.getText() === param && EVENT_USE.has(m.name.getText())) usesEventProps = true; if (ts.isIdentifier(m) && m.text === param && !(ts.isPropertyAccessExpression(m.parent) && m.parent.expression === m) && m.parent !== p) usesBare = true; ts.forEachChild(m, scan); }; scan(ex.body); }
      }
      const { line } = sf.getLineAndCharacterOfPosition(n.getStart());
      rows.push({ file: path.relative(root, f), line: line + 1, tag, kind, param, usesEventProps, usesBare, start: n.getStart(), end: n.name.getEnd() });
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}
const group = {}; for (const r of rows) { const k = `${r.tag === 'InputField' ? 'InputField' : /^[a-z]/.test(r.tag) ? 'native <' + r.tag + '>' : r.tag} | ${r.kind}${r.kind === 'inline' ? (r.usesEventProps ? ' | uses event props (OK)' : r.usesBare ? ' | uses argument as a VALUE (BUG with InputField)' : ' | argument unused') : ''}`; (group[k] ??= []).push(r); }
for (const [k, v] of Object.entries(group).sort((a, b) => b[1].length - a[1].length)) console.log(String(v.length).padStart(5), 'handlers in', String(new Set(v.map((r) => r.file)).size).padStart(4), 'files :', k);
const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(rows));
