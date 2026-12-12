"use client";

import { useState } from "react";

export default function PasswordField({ id, label, value, onValue, autoComplete }: {
  id: string; label: string; value: string; onValue: (v: string) => void; autoComplete: "current-password" | "new-password";
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password">
        <input id={id} className="input" type={show ? "text" : "password"} required autoComplete={autoComplete}
          value={value} onChange={(e) => onValue(e.target.value)} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
      </div>
    </div>
  );
}
