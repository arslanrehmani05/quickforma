/**
 * Codemod: in the listed tool files replace raw <input type="number|text" value={..} onChange={..}> with <DraftInput ...> (same props, same className)
 * and add the import. AST based; checkbox, radio, range and file inputs are untouched. Usage: node native-input-to-draftinput.cjs file1.tsx file2.tsx ... [--write]
 */
const ts = require('typescript'); const fs = require('node:fs'); const path = require('node:path');
const write = process.argv.includes('--write'); const files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let total = 0;
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX); const edits = [];
  const visit = (n) => {
    if (ts.isJsxSelfClosingElement(n) && n.tagName.getText() === 'input') {
      const attrs = Object.fromEntries(n.attributes.properties.filter(ts.isJsxAttribute).map((a) => [a.name.getText(), a.initializer ? a.initializer.getText() : 'true']));
      const type = (attrs.type || '"text"').replace(/["{}']/g, '');
      if (['number', 'text'].includes(type) && 'value' in attrs && 'onChange' in attrs) edits.push([n.tagName.getStart(), n.tagName.getEnd()]);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf); if (!edits.length) continue; total += edits.length;
  if (write) { let out = text; for (const [s, e] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, s) + 'DraftInput' + out.slice(e);
    const imp = "import { DraftInput } from '../ui/DraftInput';"; const lines = out.split('\n'); const idx = lines.reduce((m, l, i) => (l.startsWith('import ') ? i : m), 0); lines.splice(idx + 1, 0, imp); fs.writeFileSync(f, lines.join('\n')); }
  console.log(`${path.basename(f)}: ${edits.length} input(s)`);
}
console.log(`${write ? 'converted' : 'would convert'} ${total} inputs`);
