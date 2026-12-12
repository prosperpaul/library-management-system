"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthLayout from "@/components/layout/AuthLayout";
import { useAuth } from "@/context/AuthContext";

export default function LogoutPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [user, loading, router]);

  return (
    <AuthLayout title="Sign out?" intro={user ? <>You are signed in as <b>{user.name}</b>.</> : undefined}>
      <div className="auth-choice">
        <button className="btn btn-primary" onClick={logout}>Sign out</button>
        <button className="btn" onClick={() => router.back()}>Stay signed in</button>
      </div>
    </AuthLayout>
  );
}
