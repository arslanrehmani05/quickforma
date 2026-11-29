/**
 * Codemod: <InputField onChange={(val) => set(Number(val))} />  ->  <InputField onValueChange={(val) => set(Number(val))} />
 * Root cause: InputField forwards onChange to a native <input>, so the handler's argument is the React ChangeEvent, not the text;
 * Number(event) is NaN and the state is reset on every keystroke. onValueChange receives event.target.value.
 *
 * Only an `onChange` attribute that the TypeScript AST proves is (a) on an <InputField>, (b) an inline arrow/function with a parameter,
 * (c) uses that parameter as a bare value and never as an event (.target / .currentTarget / .preventDefault ...) is renamed.
 * Everything else is left alone; ambiguous cases (mixed use) are listed. Usage: node inputfield-onchange-to-onvaluechange.cjs [--write]
 */
const ts = require('typescript');
const fs = require('node:fs'); const path = require('node:path');
const root = path.resolve(__dirname, '../..'); const write = process.argv.includes('--write');
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.tsx$/.test(e.name) && !/\.test\./.test(e.name)) o.push(p); } return o; };
const EVENT_PROPS = new Set(['target', 'currentTarget', 'preventDefault', 'stopPropagation', 'persist', 'nativeEvent', 'key']);
let renamed = 0, files = 0; const ambiguous = [];
for (const f of walk(path.join(root, 'src'))) {
  const text = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = [];
  const visit = (n) => {
    if (ts.isJsxAttribute(n) && n.name.getText() === 'onChange' && n.initializer && ts.isJsxExpression(n.initializer) && n.initializer.expression) {
      const el = n.parent.parent; const tag = (ts.isJsxOpeningElement(el) || ts.isJsxSelfClosingElement(el)) ? el.tagName.getText() : '?';
      const ex = n.initializer.expression;
      if (tag === 'InputField' && (ts.isArrowFunction(ex) || ts.isFunctionExpression(ex)) && ex.parameters[0]) {
        const p = ex.parameters[0]; const param = p.name.getText(); let eventUse = false, bare = false;
        const scan = (m) => { if (ts.isPropertyAccessExpression(m) && m.expression.getText() === param && EVENT_PROPS.has(m.name.getText())) eventUse = true;
          if (ts.isIdentifier(m) && m.text === param && m.parent !== p && !(ts.isPropertyAccessExpression(m.parent) && m.parent.expression === m)) bare = true; ts.forEachChild(m, scan); };
        scan(ex.body);
        if (bare && !eventUse) edits.push([n.name.getStart(), n.name.getEnd()]);
        else if (bare && eventUse) ambiguous.push(`${path.relative(root, f)}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`);
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (!edits.length) continue;
  files++; renamed += edits.length;
  if (write) { let out = text; for (const [s, e] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, s) + 'onValueChange' + out.slice(e); fs.writeFileSync(f, out); }
}
console.log(`${write ? 'rewrote' : 'would rewrite'} ${renamed} handlers in ${files} files; ambiguous (not touched): ${ambiguous.length}`); if (ambiguous.length) console.log(ambiguous.join('\n'));
