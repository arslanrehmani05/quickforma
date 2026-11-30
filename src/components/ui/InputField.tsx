import React, { useId, useState } from 'react';
import { EMPTY_DRAFT, composeChange, onBlurResolve, onTyped, shownValue, type DraftState } from './inputDraft';

export interface InputFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  /**
   * Value callback: called with the input's current text (`event.target.value`) on every change.
   * Use this instead of `onChange` when the handler needs the typed value. `onChange` keeps its native meaning
   * (it receives the React ChangeEvent); treating that event as a value (`Number(val)`) produces NaN.
   */
  onValueChange?: (value: string) => void;
  helpText?: string;
  error?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  isMono?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  helpText,
  error,
  prefix,
  suffix,
  isMono = false,
  className = '',
  id,
  type = 'text',
  disabled,
  onChange,
  onValueChange,
  onBlur,
  value,
  ...props
}) => {
  // Draft-while-focused (see inputDraft.ts): while the visitor is typing, show exactly what they typed; the tool still receives every change and keeps its own
  // (possibly clamped) value. On blur the field shows the value the tool uses and, if it differs from what was typed, says so instead of changing silently.
  const [state, setState] = useState<DraftState>(EMPTY_DRAFT);
  const controlled = value !== undefined && Boolean(onChange || onValueChange);
  const handleChange = composeChange<React.ChangeEvent<HTMLInputElement>>(
    onChange as ((e: React.ChangeEvent<HTMLInputElement>) => void) | undefined,
    onValueChange,
  );
  // Two fields with the same label on one page (for example two "Length (in)" fields) must not share an id: the second one would lose its label.
  const uid = useId().replace(/:/g, '');
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}-${uid}` : undefined);
  const noticeId = inputId ? `${inputId}-notice` : undefined;
  const notice = !error && controlled ? state.notice : null;

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}

      <div className="relative flex items-center rounded-xl shadow-xs">
        {prefix && (
          <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none text-slate-400 text-sm">
            {prefix}
          </div>
        )}

        <input
          id={inputId}
          type={type}
          disabled={disabled}
          value={controlled ? shownValue(state, value) : value}
          onChange={
            handleChange && controlled
              ? (e) => { setState(onTyped(e.target.value)); handleChange(e); }
              : handleChange
          }
          onBlur={(e) => {
            if (controlled) setState((s) => onBlurResolve(s, { parentValue: value, min: props.min, max: props.max }));
            onBlur?.(e);
          }}
          data-draft={controlled ? 'true' : undefined}
          // Non-negative number fields open the decimal keypad on phones (a type=number field can otherwise show a full keyboard); fields that may be negative keep the default so the minus sign stays available.
          inputMode={type === 'number' && props.min !== undefined && Number(props.min) >= 0 ? 'decimal' : undefined}
          aria-invalid={error || notice ? true : undefined}
          aria-describedby={notice && noticeId ? noticeId : undefined}
          className={`w-full bg-white border ${
            error ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600/10' : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-600/10'
          } rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 transition-all ${
            prefix ? 'pl-9' : ''
          } ${suffix ? 'pr-9' : ''} ${isMono ? 'font-mono' : 'font-sans'} ${
            disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed border-slate-200' : ''
          } ${className}`}
          {...props}
        />

        {suffix && (
          <div className="absolute right-3.5 inset-y-0 flex items-center pointer-events-none text-slate-400 text-xs font-semibold">
            {suffix}
          </div>
        )}
      </div>

      {error ? (
        <p className="text-xs text-rose-600 font-medium">{error}</p>
      ) : notice ? (
        <p id={noticeId} role="status" aria-live="polite" className="text-xs text-amber-700 font-medium">{notice}</p>
      ) : helpText ? (
        <p className="text-xs text-slate-500">{helpText}</p>
      ) : null}
    </div>
  );
};
