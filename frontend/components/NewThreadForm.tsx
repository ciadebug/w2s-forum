"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, fetchMe, type Me } from "@/lib/api";

export function NewThreadForm({
  categoryId,
  categoryName,
}: {
  categoryId: string;
  categoryName: string;
}) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [checking, setChecking] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMe()
      .then(setMe)
      .finally(() => setChecking(false));
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const thread = await api<{ id: string }>("/api/threads", {
        method: "POST",
        body: JSON.stringify({ title, categoryId, content }),
      });
      router.push(`/threads/${thread.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create thread");
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="panel px-6 py-14 text-center font-mono text-[11.5px] text-text-muted">
        <span className="animate-pulse">verifying session…</span>
      </div>
    );
  }

  if (!me) {
    return (
      <div className="panel px-6 py-14 text-center">
        <p className="font-sans text-sm text-text-muted">You need an account to create topics.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/login" className="btn h-9">Log in</Link>
          <Link href="/register" className="btn btn-primary h-9">Sign up</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="panel overflow-hidden">
      <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <span className="eyebrow">compose // new thread</span>
        <span className="font-mono text-[10px] text-text-faint">encrypted at rest</span>
      </header>

      <div className="space-y-5 p-5 sm:p-6">
        {error && (
          <div className=" border border-danger/30 bg-danger/10 px-4 py-3 font-mono text-[11.5px] font-bold text-danger">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="thread-title" className="field-label">Title</label>
          <input
            id="thread-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={255}
            placeholder="What do you want to discuss?"
            className="input"
          />
        </div>

        <div>
          <label htmlFor="thread-content" className="field-label">First post</label>
          <textarea
            id="thread-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={10}
            maxLength={20_000}
            placeholder="Share details, code, links…"
            className="input min-h-[220px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span className="font-mono text-[10.5px] text-text-faint">
            posting in <span className="font-bold text-accent">{categoryName}</span> as @{me.username}
          </span>
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? "Creating…" : "Create thread"}
          </button>
        </div>
      </div>
    </form>
  );
}
