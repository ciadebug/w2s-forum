"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, fetchMe, type Me } from "@/lib/api";

const TAGS = [
  "Vulnerabilities",
  "Security",
  "Malware",
  "Cryptography",
  "Reverse Engineering",
  "Wireless",
  "Anonymity",
  "Research",
  "Leaks",
];

export function NewsForm() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [checking, setChecking] = useState(true);
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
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
      const item = await api<{ id: string }>("/api/news", {
        method: "POST",
        body: JSON.stringify({ title, tag, sourceUrl, content }),
      });
      router.push(`/news/${item.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish news");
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
        <p className="font-sans text-sm text-text-muted">Log in to submit news.</p>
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
        <span className="eyebrow">compose // intel report</span>
        <span className="font-mono text-[10px] text-text-faint">wire format v2</span>
      </header>

      <div className="space-y-5 p-5 sm:p-6">
        {error && (
          <div className=" border border-danger/30 bg-danger/10 px-4 py-3 font-mono text-[11.5px] font-bold text-danger">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="news-title" className="field-label">Headline</label>
          <input
            id="news-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={255}
            placeholder="What happened?"
            className="input"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="news-tag" className="field-label">Category tag</label>
            <input
              id="news-tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              maxLength={50}
              list="news-tags"
              placeholder="Vulnerabilities"
              className="input"
            />
            <datalist id="news-tags">
              {TAGS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="news-source" className="field-label">
              Source URL <span className="text-text-faint">(optional)</span>
            </label>
            <input
              id="news-source"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              maxLength={1000}
              placeholder="https://..."
              className="input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="news-content" className="field-label">Content</label>
          <textarea
            id="news-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={10}
            maxLength={50_000}
            placeholder="Describe the research, incident or finding. Include links and technical details."
            className="input min-h-[240px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span className="font-mono text-[10.5px] text-text-faint">publishing as @{me.username}</span>
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? "Publishing…" : "Publish news"}
          </button>
        </div>
      </div>
    </form>
  );
}
