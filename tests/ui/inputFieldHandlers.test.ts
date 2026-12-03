// Static guard (TypeScript AST): no <InputField onChange={...}> handler may use its argument as a value. That is the production bug
// "typed input is overwritten": InputField forwards onChange to a native <input>, so the argument is the React ChangeEvent.
import { describe, it, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const walk = (d: string, o: string[] = []): string[] => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.tsx$/.test(e.name) && !/\.test\./.test(e.name)) o.push(p); } return o; };
const EVENT_PROPS = new Set(['target', 'currentTarget', 'preventDefault', 'stopPropagation', 'persist', 'nativeEvent', 'key']);

describe('InputField handlers', () => {
  const offenders: string[] = []; let inputFieldHandlers = 0, valueHandlers = 0;
  for (const f of walk(path.join(root, 'src'))) {
    const sf = ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (n: ts.Node) => {
      if (ts.isJsxAttribute(n) && n.initializer && ts.isJsxExpression(n.initializer) && n.initializer.expression) {
        const el = n.parent.parent as any; const tag = el.tagName?.getText?.();
        if (tag === 'InputField') {
          const ex = n.initializer.expression; const name = n.name.getText();
          if (name === 'onValueChange') valueHandlers++;
          if (name === 'onChange') {
            inputFieldHandlers++;
            if ((ts.isArrowFunction(ex) || ts.isFunctionExpression(ex)) && ex.parameters[0]) {
              const param = ex.parameters[0].name.getText(); let eventUse = false, bare = false;
              const scan = (m: ts.Node) => { if (ts.isPropertyAccessExpression(m) && m.expression.getText() === param && EVENT_PROPS.has(m.name.getText())) eventUse = true;
                if (ts.isIdentifier(m) && m.text === param && m.parent !== ex.parameters[0] && !(ts.isPropertyAccessExpression(m.parent) && m.parent.expression === m)) bare = true; ts.forEachChild(m, scan); };
              scan(ex.body);
              if (bare && !eventUse) offenders.push(`${path.relative(root, f)}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`);
            }
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  it('no InputField onChange handler treats the React event as a value', () => { expect(offenders, offenders.slice(0, 8).join('\n')).toEqual([]); });
  it('the diagnosed handlers were migrated to onValueChange (sanity check on the scan itself)', () => { expect(valueHandlers).toBeGreaterThanOrEqual(500); expect(inputFieldHandlers).toBeGreaterThan(700); });
});
