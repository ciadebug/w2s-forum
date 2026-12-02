"use client";

import { useState } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { API_URL } from "@/lib/api";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");

    if (password !== confirm) return setError("Passwords do not match");
    if (password.length < 8) return setError("Password must be at least 8 characters");

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.get("username"),
          email: form.get("email"),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.error)
          ? data.error.map((i: { message: string }) => i.message).join(", ")
          : data.error;
        throw new Error(msg ?? "Registration failed");
      }

      // Авто-логин после регистрации
      const loginRes = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.get("username"), password }),
      });
      const loginData = await loginRes.json();
      if (loginData.token) localStorage.setItem("token", loginData.token);
      location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Sign up" subtitle="Create your account. Invite system coming soon.">
      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <div className=" border border-danger/30 bg-danger/10 px-4 py-3 font-mono text-[11.5px] font-bold text-danger">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="username" className="field-label">Username</label>
            <input
              id="username"
              name="username"
              required
              minLength={3}
              maxLength={50}
              autoComplete="username"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="email" className="field-label">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="input"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="confirm" className="field-label">Confirm</label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              required
              autoComplete="new-password"
              className="input"
            />
          </div>
        </div>

        {/* Инвайт-код — заглушка до админ-панели */}
        <div>
          <label htmlFor="invite" className="field-label">Invite code</label>
          <input
            id="invite"
            name="invite"
            disabled
            placeholder="Invite system coming soon"
            className="input cursor-not-allowed opacity-60"
          />
        </div>

        <label className="flex items-start gap-2.5 border border-border bg-bg-element/60 px-3.5 py-3 font-sans text-[11.5px] leading-relaxed text-text-muted">
          <input type="checkbox" required className="mt-0.5 size-3.5 shrink-0 accent-white" />
          I agree to the forum rules and understand that doxxing, scams and illegal sales lead to a permanent ban.
        </label>

        <button type="submit" disabled={loading} className="btn btn-primary h-11 w-full">
          {loading ? "Creating account…" : "Create account"}
        </button>

        <p className="text-center font-mono text-[11px] text-text-muted">
          Already a member?{" "}
          <a href="/login" className="font-bold text-accent hover:text-accent-hover">
            Log in
          </a>
        </p>
      </form>
    </AuthLayout>
  );
}
