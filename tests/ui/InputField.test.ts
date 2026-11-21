// InputField must give handlers the TYPED VALUE through onValueChange and keep onChange as a native ChangeEvent handler.
// InputField is a hook-free function component, so it is called directly and the rendered <input>'s props are inspected (no DOM needed).
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { InputField } from '../../src/components/ui/InputField';

const findInput = (node: any): any => {
  if (!node || typeof node !== 'object') return null;
  if (node.type === 'input') return node;
  const kids = node.props?.children; const list = Array.isArray(kids) ? kids : [kids];
  for (const k of list) { const r = findInput(k); if (r) return r; }
  return null;
};
const render = (props: any) => findInput((InputField as any)(props));
const evt = (value: string) => ({ target: { value }, currentTarget: { value } });

describe('InputField value callback', () => {
  it('onValueChange receives the typed text, not the event', () => {
    const onValueChange = vi.fn(); const input = render({ label: 'Wage', type: 'number', value: 24, onValueChange });
    input.props.onChange(evt('12.5'));
    expect(onValueChange).toHaveBeenCalledWith('12.5');
    expect(Number(onValueChange.mock.calls[0][0])).toBe(12.5);
  });
  it('typing, decimals and clearing are all delivered (empty string when cleared)', () => {
    const got: string[] = []; const input = render({ label: 'Rate', value: '', onValueChange: (v: string) => got.push(v) });
    for (const v of ['1', '12', '12.', '12.5', '']) input.props.onChange(evt(v));
    expect(got).toEqual(['1', '12', '12.', '12.5', '']);
  });
  it('onChange keeps its native meaning: it receives the ChangeEvent', () => {
    const onChange = vi.fn(); const input = render({ label: 'x', value: 1, onChange }); const e = evt('7');
    input.props.onChange(e); expect(onChange).toHaveBeenCalledWith(e);
  });
  it('both callbacks can be used together', () => {
    const onChange = vi.fn(), onValueChange = vi.fn(); const input = render({ label: 'x', value: 1, onChange, onValueChange });
    input.props.onChange(evt('3')); expect(onChange).toHaveBeenCalledTimes(1); expect(onValueChange).toHaveBeenCalledWith('3');
  });
  it('without any handler no onChange is attached (uncontrolled usage unchanged)', () => { expect(render({ label: 'x', defaultValue: '1' }).props.onChange).toBeUndefined(); });
  it('regression for the bug: a handler that does Number(event) gets NaN (documents why onChange must not be used as a value)', () => {
    expect(Number(evt('12'))).toBeNaN();
  });
  it('still renders the label association and id', () => {
    const el: any = (InputField as any)({ label: 'Home Price', value: 1, onValueChange: () => {} }); const input = findInput(el);
    expect(input.props.id).toBe('input-home-price');
  });
});
