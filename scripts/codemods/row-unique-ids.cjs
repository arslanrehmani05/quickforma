/**
 * Codemod: fix ids made by label-for-controls.cjs that sit inside a repeated row. A fixed id="x-field-1" rendered by every row of a .map(...)
 * is a duplicate id, and every label then points at the FIRST row's control. Inside a .map callback the id and its htmlFor become
 * `x-field-1-${row}` where row is the callback's index parameter (a second parameter named qfRow is added when the callback has none).
 * Only ids of the form <slug>-field-<n> (the ones this tooling generated) are touched. Usage: node row-unique-ids.cjs files... [--write]
 */
const ts = require('typescript'); const fs = require('node:fs'); const path = require('node:path');
const write = process.argv.includes('--write'); const files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const GEN = /^[a-z0-9-]+-field-\d+$/;
let fixed = 0; let filesChanged = 0; let addedParams = 0;
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = []; const handled = new Set(); const paramEdits = new Map();
  const mapCallback = (node) => { for (let p = node.parent; p; p = p.parent) { if ((ts.isArrowFunction(p) || ts.isFunctionExpression(p)) && p.parent && ts.isCallExpression(p.parent) && ts.isPropertyAccessExpression(p.parent.expression) && p.parent.expression.name.getText() === 'map') return p; } return null; };
  const visit = (n) => {
    if (ts.isJsxAttribute(n) && ['id', 'htmlFor'].includes(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer) && GEN.test(n.initializer.text)) {
      const cb = mapCallback(n);
      if (cb) {
        let idx;
        if (cb.parameters.length >= 2 && ts.isIdentifier(cb.parameters[1].name)) idx = cb.parameters[1].name.getText();
        else if (cb.parameters.length >= 1 || cb.parameters.length === 0) {
          idx = 'qfRow';
          if (!paramEdits.has(cb)) {
            const first = cb.parameters[0];
            if (cb.parameters.length === 0) paramEdits.set(cb, { pos: cb.getStart() + 1, text: idx, paren: true });
            else if (cb.parameters.length === 1) {
              const hasParen = text.slice(cb.getStart(), first.getStart()).includes('(');
              paramEdits.set(cb, hasParen ? { pos: first.getEnd(), text: `, ${idx}` } : { pos: first.getStart(), text: `(`, replaceWith: `${first.getText()}, ${idx})`, end: first.getEnd() });
            }
          }
        }
        if (idx) { edits.push([n.initializer.getStart(), n.initializer.getEnd(), '{`' + n.initializer.text + '-${' + idx + '}`}']); }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (!edits.length) continue;
  filesChanged++; fixed += edits.length / 1; addedParams += paramEdits.size;
  if (write) {
    const all = [...edits.map(([s, e, r]) => [s, e, r])];
    for (const pe of paramEdits.values()) { if (pe.replaceWith) all.push([pe.pos, pe.end, pe.replaceWith]); else all.push([pe.pos, pe.pos, pe.text]); }
    let out = text; for (const [s, e, r] of all.sort((a, b) => b[0] - a[0] || b[1] - a[1])) out = out.slice(0, s) + r + out.slice(e);
    fs.writeFileSync(f, out);
  }
  console.log(`${path.basename(f)}: ${edits.length} id attributes${paramEdits.size ? `, ${paramEdits.size} index parameter(s) added` : ''}`);
}
console.log(`${write ? 'fixed' : 'would fix'} ${fixed} id/htmlFor attributes in ${filesChanged} files (${addedParams} map callbacks got an index parameter)`);
