"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthLayout from "@/components/layout/AuthLayout";
import CodeStep from "@/components/ui/CodeStep";
import Field from "@/components/ui/Field";
import PasswordField from "@/components/ui/PasswordField";
import PasswordRules from "@/components/ui/PasswordRules";
import { useAuth, type CodeCheck } from "@/context/AuthContext";
import { wakeServer } from "@/lib/api";
import { checkPasswords } from "@/lib/password";

export default function RegisterPage() {
  const { register, user } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState<CodeCheck | null>(null);

  useEffect(wakeServer, []);
  useEffect(() => { if (user) router.replace("/"); }, [user, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = checkPasswords(password, confirm);
    if (problem) { setError(problem); return; }
    setBusy(true);
    setError("");
    const result = await register(name.trim(), email.trim(), password);
    if (result.error) setError(result.error);
    if (result.check) setCheck(result.check);
    if (result.error || result.check) setBusy(false);
  };

  if (check) return <CodeStep check={check} onBack={() => router.push("/login")} />;

  return (
    <AuthLayout title="Join the library" intro="Free to join. Borrow books off the shelf yourself, and read the classics online." footer={<>Already have one? <Link href="/login">Sign in</Link></>}>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <form className="fields" onSubmit={submit}>
        <Field id="name" label="Full name" required autoComplete="name" value={name} onValue={setName} />
        <Field id="email" label="Email" type="email" required autoComplete="email" value={email} onValue={setEmail} />
        <div>
          <PasswordField id="password" label="Password" autoComplete="new-password" value={password} onValue={setPassword} />
          <PasswordRules password={password} />
        </div>
        <PasswordField id="confirm" label="Repeat password" autoComplete="new-password" value={confirm} onValue={setConfirm} />
        <button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Joining…" : "Join the library"}</button>
      </form>
    </AuthLayout>
  );
}
