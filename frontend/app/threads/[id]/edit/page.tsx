import Link from "next/link";
import { api } from "@/lib/api";
import { EditThreadForm } from "@/components/EditThreadForm";
import type { ThreadDetail } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const thread = await api<ThreadDetail>(
    `/api/threads/${encodeURIComponent(id)}`,
  ).catch(() => null);

  if (!thread) {
    return (
      <main className="mx-auto max-w-[900px] px-5 py-16 sm:px-8">
        <div className="panel px-6 py-16 text-center">
          <h1 className="font-sans text-xl font-bold text-text">Thread not found</h1>
          <Link href="/" className="btn btn-primary mt-6">← Back to forum</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[900px] px-5 py-6 sm:px-8">
      <nav className="mb-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-faint">
        <Link href="/" className="transition hover:text-accent">forum</Link>
        {thread.category && (
          <>
            <span className="text-border-strong">/</span>
            <Link href={`/forum/${thread.category.id}`} className="transition hover:text-accent">
              {thread.category.name}
            </Link>
          </>
        )}
        <span className="text-border-strong">/</span>
        <Link href={`/threads/${thread.id}`} className="max-w-[320px] truncate transition hover:text-accent">
          {thread.title}
        </Link>
        <span className="text-border-strong">/</span>
        <span className="text-text-muted">edit</span>
      </nav>

      <header className="mb-6">
        <span className="eyebrow">modify // thread</span>
        <h1 className="mt-2 font-sans text-2xl font-black tracking-tight text-text">Edit thread</h1>
        <p className="mt-1.5 font-sans text-sm text-text-muted">
          Update the title, first post and cover image.
        </p>
      </header>

      <EditThreadForm
        threadId={thread.id}
        initialTitle={thread.title}
        initialContent={thread.posts[0]?.content ?? ""}
        initialImageUrl={thread.imageUrl}
        authorId={thread.author?.id ?? null}
      />
    </main>
  );
}
