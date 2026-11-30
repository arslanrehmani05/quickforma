/**
 * Codemod (pass 2 of the label work): give form controls that still have no accessible name an aria-label, from the best evidence in the code.
 * Targets: <input|select|textarea|DraftInput> with no aria-label, aria-labelledby, title or id (an id means label-for-controls.cjs already tied a <label>),
 * not hidden/submit/button/image, and not inside a <label>. Name sources, in order:
 *   1. a static placeholder="..."                                  -> aria-label="<placeholder>"
 *   2. a static text sibling directly before it (span/label/p)      -> aria-label="<that text without the colon>"
 *   3. the field the control edits: value={x.field}/checked={x.field} -> "Field" (camelCase and snake_case humanised, common names mapped)
 * Inside a .map((item, i) => ...) callback the name gets the row number: aria-label={`Credits, row ${i + 1}`}.
 * Anything else is reported for manual naming. Usage: node name-unlabeled-controls.cjs files... [--write] [--report out.json]
 */
const ts = require('typescript'); const fs = require('node:fs'); const path = require('node:path');
const args = process.argv.slice(2); const write = args.includes('--write'); const ri = args.indexOf('--report');
const reportPath = ri >= 0 ? args[ri + 1] : null;
const files = args.filter((a, i) => !a.startsWith('--') && (ri < 0 || i !== ri + 1));
const CONTROLS = new Set(['input', 'select', 'textarea', 'DraftInput']);
const SKIP_TYPES = new Set(['hidden', 'submit', 'button', 'image', 'reset']);
const COMMON = { qty: 'Quantity', desc: 'Description', amt: 'Amount', gpa: 'GPA', sku: 'SKU', upc: 'UPC', url: 'URL', id: 'ID', hrs: 'Hours', pct: 'Percent', cat: 'Category', uom: 'Unit of measure', num: 'Number', val: 'Value', wt: 'Weight', obs: 'Observed', exp: 'Expected' };
const human = (s) => {
  const spaced = s.replace(/[_-]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim().toLowerCase();
  const words = spaced.split(/\s+/).map((w) => COMMON[w] || w);
  const t = words.join(' '); return t.charAt(0).toUpperCase() + t.slice(1);
};
const tagOf = (n) => (ts.isJsxSelfClosingElement(n) ? n : n.openingElement).tagName.getText();
const openOf = (n) => (ts.isJsxSelfClosingElement(n) ? n : n.openingElement);
const attrsOf = (n) => openOf(n).attributes.properties.filter(ts.isJsxAttribute);
const attr = (n, name) => attrsOf(n).find((a) => a.name.getText() === name);
const staticText = (init) => { if (!init) return null; if (ts.isStringLiteral(init)) return init.text; if (ts.isJsxExpression(init) && init.expression && (ts.isStringLiteral(init.expression) || ts.isNoSubstitutionTemplateLiteral(init.expression))) return init.expression.text; return null; };
const report = {}; let fixed = 0; let manual = 0; const by = { placeholder: 0, sibling: 0, field: 0 };
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = []; const left = [];
  const idxName = (node) => { // second parameter of the nearest enclosing .map callback, if any
    for (let p = node.parent; p; p = p.parent) {
      if ((ts.isArrowFunction(p) || ts.isFunctionExpression(p)) && p.parent && ts.isCallExpression(p.parent) && ts.isPropertyAccessExpression(p.parent.expression) && p.parent.expression.name.getText() === 'map' && p.parameters.length >= 2 && ts.isIdentifier(p.parameters[1].name)) return p.parameters[1].name.getText();
    }
    return null;
  };
  const insideLabel = (node) => { for (let p = node.parent; p; p = p.parent) if (ts.isJsxElement(p) && p.openingElement.tagName.getText() === 'label') return true; return false; };
  const prevSiblingText = (node) => {
    const par = node.parent; if (!par || !(ts.isJsxElement(par) || ts.isJsxFragment(par))) return null;
    const kids = par.children.filter((k) => !(ts.isJsxText(k) && !k.getText().trim())); const i = kids.indexOf(node); if (i < 1) return null;
    const pv = kids[i - 1];
    if (ts.isJsxText(pv)) return pv.getText().trim() || null;
    if (ts.isJsxElement(pv) && ['span', 'label', 'p', 'div'].includes(pv.openingElement.tagName.getText())) {
      const inner = pv.children.filter((k) => !(ts.isJsxText(k) && !k.getText().trim()));
      if (inner.length === 1 && ts.isJsxText(inner[0])) return inner[0].getText().trim();
    }
    return null;
  };
  const visit = (n) => {
    if ((ts.isJsxSelfClosingElement(n) || ts.isJsxElement(n)) && CONTROLS.has(tagOf(n))) {
      const type = (staticText(attr(n, 'type')?.initializer) || '').toLowerCase();
      const named = attr(n, 'aria-label') || attr(n, 'aria-labelledby') || attr(n, 'title') || attr(n, 'id');
      if (!named && !SKIP_TYPES.has(type) && !insideLabel(n)) {
        let name = null; let kind = null;
        const ph = staticText(attr(n, 'placeholder')?.initializer);
        if (ph && ph.trim()) { name = ph.trim().replace(/[:.]$/, ''); kind = 'placeholder'; }
        if (!name) { const sib = prevSiblingText(n); if (sib && sib.length <= 40 && /[A-Za-z]/.test(sib)) { name = sib.replace(/[:：]\s*$/, ''); kind = 'sibling'; } }
        if (!name) {
          for (const a of ['value', 'checked']) {
            const init = attr(n, a)?.initializer;
            if (init && ts.isJsxExpression(init) && init.expression) {
              const m = /(?:^|\.)([A-Za-z_][A-Za-z0-9_]*)(?:\s*(?:\?\?|\|\|)[^]*)?$/.exec(init.expression.getText().replace(/\s+/g, ' ').replace(/\?\./g, '.'));
              if (m && !['value', 'checked', 'toString'].includes(m[1]) && m[1].length > 1) { name = human(m[1]); kind = 'field'; break; }
            }
          }
        }
        const line = sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
        if (!name) { left.push({ line, tag: tagOf(n), type }); }
        else {
          const safe = name.replace(/"/g, '&quot;').replace(/[{}]/g, '');
          const ix = kind === 'placeholder' || kind === 'sibling' ? null : idxName(n);
          const ixr = idxName(n);
          const value = ixr && kind !== 'sibling' ? `{\`${safe.replace(/`/g, "'").replace(/\$/g, '')}, row \${${ixr} + 1}\`}` : `"${safe}"`;
          edits.push([openOf(n).tagName.getEnd(), ` aria-label=${value}`]); by[kind]++; void ix;
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  fixed += edits.length; manual += left.length;
  if (edits.length || left.length) report[path.basename(f)] = { named: edits.length, manual: left };
  if (write && edits.length) { let out = text; for (const [pos, ins] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, pos) + ins + out.slice(pos); fs.writeFileSync(f, out); }
}
if (reportPath) fs.writeFileSync(reportPath, JSON.stringify(report, null, 1));
console.log(`${write ? 'named' : 'would name'} ${fixed} controls (placeholder ${by.placeholder}, sibling text ${by.sibling}, bound field ${by.field}); ${manual} left for manual naming`);
