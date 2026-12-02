"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, asset, fetchMe, readError, API_URL, type Me } from "@/lib/api";

export function EditThreadForm({
  threadId,
  initialTitle,
  initialContent,
  initialImageUrl,
  authorId,
}: {
  threadId: string;
  initialTitle: string;
  initialContent: string;
  initialImageUrl: string | null;
  authorId: string | null;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [me, setMe] = useState<Me | null>(null);
  const [checking, setChecking] = useState(true);
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    fetchMe()
      .then(setMe)
      .finally(() => setChecking(false));
  }, []);

  function flash(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(null), 2500);
  }

  async function uploadCover(file: File) {
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/threads/${threadId}/image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!res.ok) throw new Error(await readError(res));
      const data = (await res.json()) as { imageUrl: string };
      setImageUrl(data.imageUrl);
      flash("Cover updated");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function removeCover() {
    setError(null);
    setUploading(true);
    try {
      await api(`/api/threads/${threadId}/image`, { method: "DELETE" });
      setImageUrl(null);
      flash("Cover removed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove cover");
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload: { title: string; content?: string } = { title };
      if (content.trim().length > 0) payload.content = content;
      await api(`/api/threads/${threadId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      router.push(`/threads/${threadId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save thread");
      setSaving(false);
    }
  }

  async function removeThread() {
    setError(null);
    setDeleting(true);
    try {
      await api(`/api/threads/${threadId}`, { method: "DELETE" });
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete thread");
      setDeleting(false);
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
        <p className="font-sans text-sm text-text-muted">Log in to edit this thread.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/login" className="btn btn-primary h-9">Log in</Link>
        </div>
      </div>
    );
  }

  const canEdit =
    (authorId !== null && me.id === authorId) || !!me.isAdmin || !!me.isModerator;
  if (!canEdit) {
    return (
      <div className="panel px-6 py-14 text-center">
        <p className="font-sans text-sm text-danger">You can&apos;t edit this thread.</p>
        <Link href={`/threads/${threadId}`} className="btn mt-5 h-9">← Back to thread</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className="border border-border-strong bg-bg-element px-4 py-2.5 font-mono text-[11.5px] font-bold text-text">
          {message}
        </div>
      )}
      {error && (
        <div className=" border border-danger/30 bg-danger/10 px-4 py-2.5 font-mono text-[11.5px] font-bold text-danger">
          {error}
        </div>
      )}

      {/* Обложка темы */}
      <section className="panel overflow-hidden">
        <header className="panel-head">
          <div>
            <span className="eyebrow">media // cover</span>
            <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Thread cover</h2>
          </div>
          <span className="font-mono text-[10px] text-text-faint">ratio 16:9</span>
        </header>
        <div className="p-5 sm:p-6">
          <div className="relative flex h-48 items-center justify-center overflow-hidden border border-border bg-bg-input">
            {imageUrl ? (
              <img src={asset(imageUrl)!} alt="" className="size-full object-cover" />
            ) : (
              <span className="font-mono text-[11px] text-text-faint">no cover image</span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="btn h-9"
            >
              {uploading ? "Uploading…" : imageUrl ? "Replace cover" : "Upload cover"}
            </button>
            {imageUrl && (
              <button
                type="button"
                onClick={removeCover}
                disabled={uploading}
                className="btn btn-danger h-9"
              >
                Remove
              </button>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadCover(file);
                e.target.value = "";
              }}
            />
            <span className="font-mono text-[10px] text-text-faint">PNG/JPG/WebP · max 5MB</span>
          </div>
        </div>
      </section>

      {/* Заголовок и первый пост */}
      <form onSubmit={save} className="panel space-y-5 p-5 sm:p-6">
        <div>
          <label htmlFor="thread-title" className="field-label">Title</label>
          <input
            id="thread-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={255}
            className="input"
          />
        </div>

        <div>
          <label htmlFor="thread-content" className="field-label">First post</label>
          <textarea
            id="thread-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            maxLength={20_000}
            placeholder="Share details, code, links..."
            className="input min-h-[220px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span className="font-mono text-[10.5px] text-text-faint">editing as @{me.username}</span>
          <div className="flex gap-2">
            <Link href={`/threads/${threadId}`} className="btn h-9">Cancel</Link>
            <button type="submit" disabled={saving} className="btn btn-primary h-9">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </form>

      {/* Удаление темы */}
      <section className=" border border-danger/25 bg-bg-card">
        <header className="border-b border-danger/15 px-5 py-4 sm:px-6">
          <span className="eyebrow text-danger">danger // irreversible</span>
          <h2 className="mt-1.5 font-sans text-sm font-bold text-danger">Danger zone</h2>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <div>
            <div className="font-sans text-[13px] font-semibold text-text">Delete thread</div>
            <div className="mt-0.5 font-sans text-[11.5px] text-text-muted">
              Irreversible. All posts and the cover image will be removed.
            </div>
          </div>
          {confirmDelete ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={removeThread}
                disabled={deleting}
                className="btn h-9 border-danger bg-danger text-bg hover:bg-danger/90"
              >
                {deleting ? "Deleting…" : "Confirm delete"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="btn h-9"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="btn btn-danger h-9"
            >
              Delete thread…
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
