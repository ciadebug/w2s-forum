"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, fetchMe, type Me } from "@/lib/api";

export function ReplyForm({
  threadId,
  locked,
}: {
  threadId: string;
  locked: boolean;
}) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [checking, setChecking] = useState(true);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMe()
      .then(setMe)
      .finally(() => setChecking(false));
  }, []);

  if (locked) {
    return (
      <div className="flex items-center gap-3 border border-border bg-bg-card px-5 py-4 font-mono text-[12px] text-text-muted">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <rect x="2.5" y="6" width="9" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        This thread is locked. New replies are disabled.
      </div>
    );
  }

  if (checking) {
    return (
      <div className="border border-border bg-bg-card px-5 py-5 font-mono text-[12px] text-text-muted">
        <span className="animate-pulse">verifying session…</span>
      </div>
    );
  }

  if (!me) {
    return (
      <div className="panel flex flex-wrap items-center justify-between gap-3 px-5 py-5">
        <div>
          <div className="font-sans text-sm font-semibold text-text">Log in to join the discussion</div>
          <div className="mt-0.5 font-mono text-[10.5px] text-text-faint">
            anonymous read access granted · write access requires an account
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/login" className="btn h-9">Log in</Link>
          <Link href="/register" className="btn btn-primary h-9">Sign up</Link>
        </div>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api(`/api/threads/${threadId}/posts`, {
        method: "POST",
        body: JSON.stringify({ content }),
      });
      setContent("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post reply");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="panel overflow-hidden">
      <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2 font-mono text-[11px] text-text-muted">
          <span className="size-1.5 bg-accent" />
          reply as <span className="font-bold text-accent">@{me.username}</span>
        </div>
        <span className="font-mono text-[10px] text-text-faint">{content.length} / 20000</span>
      </header>

      <div className="space-y-3 p-4">
        {error && (
          <div className=" border border-danger/30 bg-danger/10 px-4 py-2.5 font-mono text-[11.5px] font-bold text-danger">
            {error}
          </div>
        )}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows={5}
          maxLength={20_000}
          placeholder="Share findings, code, links…"
          className="input min-h-[120px]"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="hidden font-mono text-[10px] text-text-faint sm:block">
            markdown friendly · no doxxing · no scams
          </span>
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? "Posting…" : "Post reply"}
          </button>
        </div>
      </div>
    </form>
  );
}
