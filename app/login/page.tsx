"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthLayout from "@/components/layout/AuthLayout";
import Field from "@/components/ui/Field";
import PasswordField from "@/components/ui/PasswordField";
import { useAuth } from "@/context/AuthContext";
import { wakeServer } from "@/lib/api";

function ExpiredNotice() {
  return useSearchParams().has("expired")
    ? <p className="notice" role="status">Your session ended. Sign in again to carry on.</p> : null;
}

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(wakeServer, []);
  useEffect(() => { if (user) router.replace("/"); }, [user, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const err = await login(email.trim(), password);
    if (err) { setError(err); setBusy(false); }
  };

  return (
    <AuthLayout title="Sign in" footer={<>New here? <Link href="/register">Create an account</Link></>}>
      <Suspense><ExpiredNotice /></Suspense>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <form className="fields" onSubmit={submit}>
        <Field id="email" label="Email" type="email" required autoComplete="email" value={email} onValue={setEmail} />
        <PasswordField id="password" label="Password" autoComplete="current-password" value={password} onValue={setPassword} />
        <button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="auth-aside"><Link href="/forgot-password">Forgot your password?</Link></p>
    </AuthLayout>
  );
}
