import React, { useId, useState } from 'react';
import { EMPTY_DRAFT, onBlurResolve, onTyped, shownValue, type DraftState } from './inputDraft';

export interface DraftInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Id for the validation notice; defaults to `${id}-notice` when an id is given. */
  noticeClassName?: string;
}

/**
 * A native <input> with the same draft-while-focused behaviour as InputField (see inputDraft.ts), for tools that render their own raw inputs:
 * while focused it shows exactly what the visitor typed; on blur it shows the value the tool uses and, if that differs from what was typed, announces why.
 * Drop-in replacement for `<input value={x} onChange={(e) => ...}>`: same props, same className, same event semantics.
 */
export const DraftInput: React.FC<DraftInputProps> = ({ value, onChange, onBlur, id, noticeClassName = 'block text-xs text-amber-700 font-medium mt-1', ...props }) => {
  const [state, setState] = useState<DraftState>(EMPTY_DRAFT);
  const controlled = value !== undefined && Boolean(onChange);
  const generatedId = useId();
  // The notice must be programmatically tied to the input even when the tool gave the raw input no id (found by the visual regression run).
  const noticeId = `${id || generatedId}-notice`;
  const notice = controlled ? state.notice : null;
  return (
    <>
      <input
        id={id}
        data-draft={controlled ? 'true' : undefined}
        value={controlled ? shownValue(state, value) : value}
        onChange={onChange && controlled ? (e) => { setState(onTyped(e.target.value)); onChange(e); } : onChange}
        onBlur={(e) => {
          if (controlled) setState((s) => onBlurResolve(s, { parentValue: value, min: props.min, max: props.max }));
          onBlur?.(e);
        }}
        aria-invalid={notice ? true : undefined}
        aria-describedby={notice && noticeId ? noticeId : undefined}
        {...props}
      />
      {notice && <span id={noticeId} role="status" aria-live="polite" className={noticeClassName}>{notice}</span>}
    </>
  );
};
