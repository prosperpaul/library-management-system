"use client";

import { useEffect, useState, type FormEvent } from "react";
import AuthLayout from "@/components/layout/AuthLayout";
import { useAuth, type CodeCheck } from "@/context/AuthContext";

const WAIT = 60; // seconds before another code can be sent; matches the server

/** Second step of signing in: the 6-digit code sent by email. */
export default function CodeStep({ check: first, onBack }: { check: CodeCheck; onBack: () => void }) {
  const { verifyCode, resendCode } = useAuth();
  const [check, setCheck] = useState(first);
  const [code, setCode] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(WAIT);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNote("");
    const result = await verifyCode(check.challenge, code, remember);
    if (result.error) { setError(result.error); setBusy(false); }
  };

  const resend = async () => {
    setError("");
    setNote("");
    const result = await resendCode(check.challenge);
    if (result.check) { setCheck(result.check); setCode(""); setWait(WAIT); setNote("A new code is on its way."); }
    else if (result.error) setError(result.error);
  };

  return (
    <AuthLayout title="Check your email"
      intro={<>We sent a 6-digit code to <b>{check.email}</b>. It works for 10 minutes.</>}
      footer={<button type="button" className="link-btn" onClick={onBack}>Use a different account</button>}>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {note && <p className="notice" role="status">{note}</p>}
      <form className="fields" onSubmit={submit}>
        <div className="field">
          <label htmlFor="code">Code</label>
          <input id="code" className="input input-code" required autoFocus autoComplete="one-time-code"
            inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="000000"
            value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} />
        </div>
        <label className="check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Don&apos;t ask again on this device for 30 days
        </label>
        <button className="btn btn-primary btn-wide" disabled={busy || code.length !== 6}>{busy ? "Checking…" : "Sign in"}</button>
      </form>
      <p className="auth-aside">
        Nothing arrived? Check your spam folder, or{" "}
        <button type="button" className="link-btn" disabled={wait > 0} onClick={resend}>
          {wait > 0 ? `send a new code in ${wait}s` : "send a new code"}
        </button>
      </p>
    </AuthLayout>
  );
}
