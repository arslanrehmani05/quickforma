/**
 * Codemod: give every raw <label> that is not tied to a control a htmlFor and give its control the matching id.
 * AST based (TypeScript compiler API). Only the unambiguous case is changed:
 *   <label ...>Text</label>  followed (next JSX sibling) by  <input|select|textarea .../>
 *   or followed by a wrapper element that contains exactly ONE form control (for example a "$" prefix span + input).
 * Skipped and reported (manual follow-up): labels that already have htmlFor, labels that wrap their control, labels followed by anything else
 * (buttons, custom components, several controls), and controls whose id is not a plain string literal.
 * Ids are deterministic: <file-slug>-field-<n>, unique within the file. Usage: node label-for-controls.cjs file1.tsx ... [--write] [--report out.json]
 */
const ts = require('typescript'); const fs = require('node:fs'); const path = require('node:path');
const args = process.argv.slice(2);
const write = args.includes('--write');
const ri = args.indexOf('--report');
const reportPath = ri >= 0 ? args[ri + 1] : null;
const files = args.filter((a, i) => !a.startsWith('--') && (ri < 0 || i !== ri + 1));
const CONTROLS = new Set(['input', 'select', 'textarea', 'DraftInput']); // DraftInput is our native-input wrapper: it forwards id
const slug = (f) => path.basename(f).replace(/\.tsx?$/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const tagName = (n) => (ts.isJsxSelfClosingElement(n) ? n.tagName : n.openingElement.tagName).getText();
const attrsOf = (n) => (ts.isJsxSelfClosingElement(n) ? n.attributes : n.openingElement.attributes).properties.filter(ts.isJsxAttribute);
const attr = (n, name) => attrsOf(n).find((a) => a.name.getText() === name);
const openNode = (n) => (ts.isJsxSelfClosingElement(n) ? n : n.openingElement);
const isControlEl = (n) => (ts.isJsxSelfClosingElement(n) || ts.isJsxElement(n)) && CONTROLS.has(tagName(n)) && !['hidden', 'submit', 'button', 'checkbox', 'radio'].includes((attr(n, 'type')?.initializer?.getText() || '').replace(/["'{}]/g, ''));
const jsxChildren = (n) => (ts.isJsxElement(n) || ts.isJsxFragment(n) ? n.children : []);
const meaningful = (kids) => kids.filter((k) => !(ts.isJsxText(k) && !k.getText().trim()));
function controlsIn(n, out = []) { // all form controls inside n (including n)
  if (isControlEl(n)) out.push(n);
  ts.forEachChild(n, (c) => controlsIn(c, out));
  return out;
}
const report = {}; let totalFixed = 0; let totalSkipped = 0;
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const existing = new Set([...text.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]));
  let counter = 0; const edits = []; const skipped = [];
  const nextId = () => { let id; do { counter++; id = `${slug(f)}-field-${counter}`; } while (existing.has(id)); existing.add(id); return id; };
  const visit = (n) => {
    const kids = meaningful(jsxChildren(n));
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i];
      if (!ts.isJsxElement(k) || tagName(k) !== 'label') continue;
      const line = sf.getLineAndCharacterOfPosition(k.getStart()).line + 1;
      const label = k.getText().replace(/\s+/g, ' ').slice(0, 60);
      if (attr(k, 'htmlFor')) continue; // already tied
      if (controlsIn(k).length) { skipped.push({ line, label, why: 'label wraps its control (already associated)' }); continue; }
      const nxt = kids[i + 1];
      if (!nxt || !(ts.isJsxElement(nxt) || ts.isJsxSelfClosingElement(nxt))) { skipped.push({ line, label, why: 'no element directly after the label' }); continue; }
      let target = null;
      if (isControlEl(nxt)) target = nxt;
      else { const found = controlsIn(nxt); if (found.length === 1) target = found[0]; else { skipped.push({ line, label, why: found.length ? `${found.length} controls after the label` : `next element <${tagName(nxt)}> holds no control` }); continue; } }
      const idAttr = attr(target, 'id');
      let idExpr; let addId = false;
      if (idAttr) {
        const init = idAttr.initializer;
        if (init && ts.isStringLiteral(init)) idExpr = init.text; // plain literal: reuse
        else if (init && ts.isJsxExpression(init) && init.expression) idExpr = { expr: init.expression.getText() }; // dynamic id: reuse the same expression
        else { skipped.push({ line, label, why: 'control has an id that cannot be reused' }); continue; }
      } else { idExpr = nextId(); addId = true; }
      const labelOpen = openNode(k).tagName.getEnd();
      edits.push([labelOpen, typeof idExpr === 'string' ? ` htmlFor="${idExpr}"` : ` htmlFor={${idExpr.expr}}`]);
      if (addId) edits.push([openNode(target).tagName.getEnd(), ` id="${idExpr}"`]);
      totalFixed++;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  totalSkipped += skipped.length;
  if (edits.length || skipped.length) report[path.basename(f)] = { fixed: edits.filter((e) => e[1].startsWith(' htmlFor')).length, skipped };
  if (write && edits.length) {
    let out = text;
    for (const [pos, ins] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, pos) + ins + out.slice(pos);
    fs.writeFileSync(f, out);
  }
}
if (reportPath) fs.writeFileSync(reportPath, JSON.stringify(report, null, 1));
console.log(`${write ? 'fixed' : 'would fix'} ${totalFixed} labels in ${Object.values(report).filter((r) => r.fixed).length} files; ${totalSkipped} labels left for manual review`);
