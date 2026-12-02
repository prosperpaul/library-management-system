"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

const inputStyle: React.CSSProperties = {
  width: "100%", background: "var(--surface2)",
  border: "1px solid var(--border)", borderRadius: "8px",
  padding: "10px 12px", color: "var(--text)", fontSize: "14px",
  outline: "none", fontFamily: "inherit", boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "11px", color: "var(--text-dim)",
  textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px", fontWeight: 600,
};

function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const longEnough = password.length >= 8;
  const matches = password !== "" && password === confirm;
  const canSubmit = longEnough && matches && !loading;

  const handleSubmit = async () => {
    if (!longEnough) { setError("Password must be at least 8 characters."); return; }
    if (!matches) { setError("Passwords do not match."); return; }
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/reset-password", { token, password }, false);
      setDone(true);
      setTimeout(() => router.push("/login"), 2500);
    } catch (e: any) {
      setError(e instanceof TypeError ? "Could not connect to server. Please try again." : e.message || "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div style={{ textAlign: "center", fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.7 }}>
        This reset link is missing its token. Please request a new one.
        <div style={{ marginTop: "18px" }}>
          <Link href="/forgot-password" style={{ color: "var(--accent)", fontWeight: 600 }}>Request a new link →</Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div style={{ textAlign: "center", padding: "10px 0" }}>
        <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "64px", height: "64px", borderRadius: "50%", background: "color-mix(in srgb, var(--success) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--success) 25%, transparent)", marginBottom: "20px" }}>
          <svg width="28" height="28" fill="none" stroke="var(--success)" strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
        </div>
        <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--text)", marginBottom: "10px" }}>Password updated</div>
        <div style={{ fontSize: "13px", color: "var(--text-dim)" }}>Taking you to sign in…</div>
      </div>
    );
  }

  return (
    <>
      <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "24px", lineHeight: 1.7 }}>
        Choose a new password for your account.
      </p>

      {error && (
        <div className="anim-slide-down" style={{ background: "color-mix(in srgb, var(--danger) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 25%, transparent)", borderRadius: "8px", padding: "10px 14px", marginBottom: "18px", color: "var(--danger)", fontSize: "13px" }}>
          {error}
          {/expired|invalid/i.test(error) && (
            <> <Link href="/forgot-password" style={{ color: "var(--danger)", fontWeight: 600, textDecoration: "underline" }}>Request a new link</Link></>
          )}
        </div>
      )}

      <div style={{ marginBottom: "16px" }}>
        <label style={labelStyle}>New Password</label>
        <div style={{ position: "relative" }}>
          <input
            type={show ? "text" : "password"} value={password} placeholder="At least 8 characters"
            onChange={(e) => setPassword(e.target.value)}
            style={{ ...inputStyle, paddingRight: "60px" }}
            autoComplete="new-password"
          />
          <button type="button" onClick={() => setShow(s => !s)}
            style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-dim)", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>
            {show ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: "22px" }}>
        <label style={labelStyle}>Confirm Password</label>
        <input
          type={show ? "text" : "password"} value={confirm} placeholder="Repeat the password"
          onChange={(e) => setConfirm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && canSubmit && handleSubmit()}
          style={inputStyle}
          autoComplete="new-password"
        />
        {confirm && !matches && (
          <div style={{ fontSize: "12px", color: "var(--danger)", marginTop: "6px" }}>Passwords do not match</div>
        )}
      </div>

      <button
        onClick={handleSubmit} disabled={!canSubmit}
        className="btn-primary"
        style={{
          width: "100%", padding: "12px",
          background: canSubmit ? "var(--accent)" : "var(--surface3)",
          color: canSubmit ? "var(--accent-fg)" : "var(--text-dim)",
          border: "none", borderRadius: "10px", fontSize: "15px",
          fontWeight: 700, cursor: canSubmit ? "pointer" : "not-allowed",
          fontFamily: "inherit", opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? "Updating..." : "Set New Password →"}
      </button>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <main style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      minHeight: "100vh", padding: "20px",
      background: "var(--bg)",
      backgroundImage: "radial-gradient(circle at 1px 1px, var(--hover-bg) 1px, transparent 0)",
      backgroundSize: "28px 28px",
    }}>
      <div className="anim-fade-up" style={{
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: "20px", padding: "40px 36px", width: "380px", maxWidth: "100%",
        boxShadow: "var(--shadow-lg)",
      }}>
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "48px", height: "48px", borderRadius: "14px", background: "color-mix(in srgb, var(--accent) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--accent) 20%, transparent)", marginBottom: "16px" }}>
            <svg width="22" height="22" fill="none" stroke="var(--accent)" strokeWidth="1.8" viewBox="0 0 24 24">
              <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          </div>
          <div style={{ fontFamily: "serif", fontSize: "26px", color: "var(--accent)", letterSpacing: "0.5px" }}>LibraryOS</div>
          <div style={{ fontSize: "13px", color: "var(--text-dim)", marginTop: "4px" }}>Set a new password</div>
        </div>

        <Suspense fallback={<div style={{ height: "200px" }} />}>
          <ResetPasswordForm />
        </Suspense>

        <p style={{ textAlign: "center", fontSize: "13px", color: "var(--text-dim)", marginTop: "24px" }}>
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 500 }}>Back to sign in</Link>
        </p>
      </div>
    </main>
  );
}
