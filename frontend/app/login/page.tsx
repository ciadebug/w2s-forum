"use client";

import { useState } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { API_URL } from "@/lib/api";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.get("username"),
          password: form.get("password"),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Login failed");
      localStorage.setItem("token", data.token);
      location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Enter your credentials to reconnect.">
      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <div className=" border border-danger/30 bg-danger/10 px-4 py-3 font-mono text-[11.5px] font-bold text-danger">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="username" className="field-label">Username or email</label>
          <input id="username" name="username" required autoComplete="username" className="input" />
        </div>

        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="input"
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 font-mono text-[11px] text-text-muted">
            <input type="checkbox" className="size-3.5 accent-white" />
            Remember me
          </label>
          <a href="/forgot" className="font-mono text-[11px] font-semibold text-text-muted transition hover:text-accent">
            Forgot password?
          </a>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary h-11 w-full">
          {loading ? "Verifying…" : "Log in"}
        </button>

        <p className="text-center font-mono text-[11px] text-text-muted">
          No account?{" "}
          <a href="/register" className="font-bold text-accent hover:text-accent-hover">
            Sign up
          </a>
        </p>
      </form>
    </AuthLayout>
  );
}
