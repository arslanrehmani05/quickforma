import React from 'react';
import { InputField } from './InputField';
import { RateSourceNote, type RateSource } from './RateSourceNote';

export interface FeeRateField {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  prefix?: string;
  suffix?: string;
}

export interface FeeRatesPanelProps {
  fields: FeeRateField[];
  checked: string;
  sources: RateSource[];
  note?: string;
}

/**
 * The published fees a tool uses, as editable fields, with the date they were checked and their sources.
 * Every fee-based tool shows this, so visitors can match the rates to their own account if a platform changes its fees.
 */
export const FeeRatesPanel: React.FC<FeeRatesPanelProps> = ({ fields, checked, sources, note }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
    <h4 className="text-sm font-semibold text-slate-800">Fee rates used (edit to match your account)</h4>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {fields.map((f) => (
        <InputField
          key={f.label}
          label={f.label}
          type="number"
          min={0}
          step={f.step ?? 0.01}
          value={f.value}
          prefix={f.prefix}
          suffix={f.suffix}
          onValueChange={(v) => f.onChange(Math.max(0, Number(v) || 0))}
        />
      ))}
    </div>
    <RateSourceNote checked={checked} sources={sources} note={note} />
  </div>
);
