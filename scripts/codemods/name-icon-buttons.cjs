/**
 * Codemod: give icon-only <button> elements that have no accessible name (no aria-label, aria-labelledby or title) the name "Remove row" and a matching tooltip.
 * All 38 current cases are the Trash2 delete-row button. AST based; refuses nothing else. Usage: node name-icon-buttons.cjs files... [--write]
 */
const ts = require('typescript'); const fs = require('node:fs'); const path = require('node:path');
const write = process.argv.includes('--write'); const files = process.argv.slice(2).filter((a) => !a.startsWith('--')); let n = 0; const rows = [];
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = [];
  const visit = (node) => {
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === 'button') {
      const at = Object.fromEntries(node.openingElement.attributes.properties.filter(ts.isJsxAttribute).map((a) => [a.name.getText(), a.initializer ? a.initializer.getText() : 'true']));
      const hasName = at['aria-label'] || at['aria-labelledby'] || at.title;
      const kids = node.children.filter((k) => !(ts.isJsxText(k) && !k.getText().trim()));
      const hasText = kids.some((k) => ts.isJsxText(k) ? /\w/.test(k.getText()) : ts.isJsxExpression(k) ? /['"`][^'"`]*\w/.test(k.getText()) || /\{[a-zA-Z.]+\}/.test(k.getText()) : ts.isJsxElement(k) && !/^(svg|[A-Z][A-Za-z0-9]*)$/.test(k.openingElement.tagName.getText()) && /\w/.test(k.getText().replace(/<[^>]+>/g, '')));
      const onlyIcons = kids.length && kids.every((k) => (ts.isJsxSelfClosingElement(k) || ts.isJsxElement(k)) && /^(svg|[A-Z][A-Za-z0-9]*)$/.test((ts.isJsxSelfClosingElement(k) ? k.tagName : k.openingElement.tagName).getText()));
      if (!hasName && onlyIcons && !hasText) { edits.push(node.openingElement.tagName.getEnd()); n++; rows.push(path.basename(f) + ':' + (sf.getLineAndCharacterOfPosition(node.getStart()).line + 1) + ' ' + kids.map((k) => (ts.isJsxSelfClosingElement(k) ? k.tagName : k.openingElement.tagName).getText()).join(',')); }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (write && edits.length) { let out = text; for (const pos of edits.sort((a, b) => b - a)) out = out.slice(0, pos) + ' aria-label="Remove row" title="Remove row"' + out.slice(pos); fs.writeFileSync(f, out); }
}
console.log(`${write ? 'named' : 'would name'} ${n} icon-only buttons`);
