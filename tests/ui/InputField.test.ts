// InputField structure (server render; event behaviour is covered by tests/ui/inputDraft.test.ts and by the real-typing browser scripts).
import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { InputField } from '../../src/components/ui/InputField';

const html = (props: any) => renderToStaticMarkup(React.createElement(InputField, props));

describe('InputField markup', () => {
  it('associates the label with the input and derives the id from the label', () => {
    const h = html({ label: 'Home Price', type: 'number', value: 350000, onValueChange: () => {} });
    const m = /for="(input-home-price-[^"]+)"/.exec(h); expect(m).not.toBeNull(); expect(h).toContain(`id="${m![1]}"`); expect(h).toContain('value="350000"');
  });
  it('controlled fields show the tool value initially (no draft yet) and render no notice', () => {
    const h = html({ label: 'Rate', type: 'number', value: 6.5, min: 0, max: 20, onValueChange: () => {} });
    expect(h).toContain('value="6.5"'); expect(h).toContain('min="0"'); expect(h).toContain('max="20"'); expect(h).not.toContain('role="status"'); expect(h).not.toContain('aria-invalid');
  });
  it('help text and explicit errors still render; an explicit error wins over notices', () => {
    expect(html({ label: 'A', value: 1, onValueChange: () => {}, helpText: 'Hint' })).toContain('Hint');
    const h = html({ label: 'A', value: 1, onValueChange: () => {}, error: 'Required' }); expect(h).toContain('Required'); expect(h).toContain('aria-invalid="true"');
  });
  it('uncontrolled usage (no value or no handler) is unchanged', () => {
    expect(html({ label: 'Name', defaultValue: 'x' })).toContain('value="x"');
    expect(html({ label: 'Name', value: 'fixed', readOnly: true })).toContain('value="fixed"');
  });
  it('prefix and suffix still render', () => { const h = html({ label: 'A', value: 1, onValueChange: () => {}, prefix: '$', suffix: '%' }); expect(h).toContain('$'); expect(h).toContain('%'); });
});

import { DraftInput } from '../../src/components/ui/DraftInput';
describe('DraftInput markup (raw-input replacement)', () => {
  const dhtml = (props: any) => renderToStaticMarkup(React.createElement(DraftInput, props));
  it('renders a native input with the same props and className, marked as draft-enabled when controlled', () => {
    const h = dhtml({ type: 'number', value: 5, onChange: () => {}, min: '0.001', className: 'w-full x' });
    expect(h).toContain('<input'); expect(h).toContain('value="5"'); expect(h).toContain('min="0.001"'); expect(h).toContain('class="w-full x"'); expect(h).toContain('data-draft="true"'); expect(h).not.toContain('role="status"');
  });
  it('without a value or handler it behaves like a plain input', () => { const h = dhtml({ type: 'text', defaultValue: 'a' }); expect(h).toContain('value="a"'); expect(h).not.toContain('data-draft'); });
});
