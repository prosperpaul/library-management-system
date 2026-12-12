import type { InputHTMLAttributes } from "react";

export default function Field({ label, hint, value, onValue, id, required, ...rest }: {
  label: string; hint?: string; value: string; onValue: (v: string) => void; id: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "id">) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}{!required && <span className="optional">optional</span>}</label>
      <input id={id} className="input" value={value} required={required}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(e) => onValue(e.target.value)} {...rest} />
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}
