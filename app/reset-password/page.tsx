"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AuthLayout from "@/components/layout/AuthLayout";
import PasswordField from "@/components/ui/PasswordField";
import PasswordRules from "@/components/ui/PasswordRules";
import { api, errorMessage } from "@/lib/api";
import { checkPasswords } from "@/lib/password";

function ResetPassword() {
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = checkPasswords(password, confirm);
    if (problem) { setError(problem); return; }
    setBusy(true);
    setError("");
    try {
      await api.post("/auth/reset-password", { token, password }, false);
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, "The password was not changed. Try again."));
      setBusy(false);
    }
  };

  if (!token) {
    return <AuthLayout title="This link is incomplete" intro="Open the link from your email again, or ask for a new one."
      footer={<Link href="/forgot-password">Send a new link</Link>} />;
  }
  if (done) {
    return <AuthLayout title="Password changed" intro="You can sign in with your new password now."
      footer={<Link href="/login">Sign in</Link>} />;
  }
  return (
    <AuthLayout title="Set a new password" footer={<>Link expired? <Link href="/forgot-password">Send a new one</Link></>}>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <form className="fields" onSubmit={submit}>
        <div>
          <PasswordField id="password" label="New password" autoComplete="new-password" value={password} onValue={setPassword} />
          <PasswordRules password={password} />
        </div>
        <PasswordField id="confirm" label="Repeat password" autoComplete="new-password" value={confirm} onValue={setConfirm} />
        <button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
      </form>
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return <Suspense><ResetPassword /></Suspense>;
}
