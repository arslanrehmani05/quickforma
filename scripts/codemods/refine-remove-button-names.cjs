/**
 * Codemod: replace the generic aria-label/title "Remove row" (added by name-icon-buttons.cjs) with the name of what the click handler removes:
 * onClick={() => removeCourse(c.id)} -> "Remove course". Inside a .map((x, i) => ...) callback the row number is added: "Remove course, row 2".
 * Buttons whose handler does not follow the remove<Noun>/delete<Noun> pattern keep "Remove row". Usage: node refine-remove-button-names.cjs files... [--write]
 */
const ts = require('typescript'); const fs = require('node:fs'); const path = require('node:path');
const write = process.argv.includes('--write'); const files = process.argv.slice(2).filter((a) => !a.startsWith('--')); let changed = 0; let kept = 0;
const words = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX); const edits = [];
  const idxName = (node) => { for (let p = node.parent; p; p = p.parent) { if ((ts.isArrowFunction(p) || ts.isFunctionExpression(p)) && p.parent && ts.isCallExpression(p.parent) && ts.isPropertyAccessExpression(p.parent.expression) && p.parent.expression.name.getText() === 'map' && p.parameters.length >= 2 && ts.isIdentifier(p.parameters[1].name)) return p.parameters[1].name.getText(); } return null; };
  const visit = (n) => {
    if (ts.isJsxElement(n) && n.openingElement.tagName.getText() === 'button') {
      const at = n.openingElement.attributes.properties.filter(ts.isJsxAttribute);
      const al = at.find((a) => a.name.getText() === 'aria-label' && a.initializer && ts.isStringLiteral(a.initializer) && a.initializer.text === 'Remove row');
      const ti = at.find((a) => a.name.getText() === 'title' && a.initializer && ts.isStringLiteral(a.initializer) && a.initializer.text === 'Remove row');
      const oc = at.find((a) => a.name.getText() === 'onClick');
      if (al && ti && oc) {
        const m = /\b(?:remove|delete)([A-Z][A-Za-z0-9]*)\s*\(/.exec(oc.initializer.getText());
        if (m) { const noun = words(m[1]); const idx = idxName(n); const label = `Remove ${noun}`;
          edits.push([al.initializer.getStart(), al.initializer.getEnd(), idx ? '{`' + label + ', row ${' + idx + ' + 1}`}' : `"${label}"`]);
          edits.push([ti.initializer.getStart(), ti.initializer.getEnd(), `"${label}"`]); changed++; } else kept++;
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (write && edits.length) { let out = text; for (const [s, e, r] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, s) + r + out.slice(e); fs.writeFileSync(f, out); }
}
console.log(`${write ? 'renamed' : 'would rename'} ${changed} buttons; ${kept} keep "Remove row"`);
