"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import AuthLayout from "@/components/layout/AuthLayout";
import Field from "@/components/ui/Field";
import { api, errorMessage, wakeServer } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(wakeServer, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/auth/forgot-password", { email: email.trim() }, false);
      setSent(true);
    } catch (err) {
      setError(errorMessage(err, "The link was not sent. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const back = <Link href="/login">Back to sign in</Link>;
  if (sent) {
    return <AuthLayout title="Check your email" footer={back}
      intro={<>If <b>{email}</b> has an account, a link to set a new password is on its way. It works for one hour.</>} />;
  }
  return (
    <AuthLayout title="Forgot your password?" intro="Enter your email and we will send you a link to set a new one." footer={back}>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <form className="fields" onSubmit={submit}>
        <Field id="email" label="Email" type="email" required autoComplete="email" value={email} onValue={setEmail} />
        <button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Sending…" : "Send the link"}</button>
      </form>
    </AuthLayout>
  );
}
