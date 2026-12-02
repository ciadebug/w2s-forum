import Link from "next/link";
import { api, asset } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { ReplyForm } from "@/components/ReplyForm";
import { EditThreadButton } from "@/components/EditThreadButton";
import type { ThreadDetail } from "@/lib/types";

export const dynamic = "force-dynamic";

function Avatar({
  username,
  avatarUrl,
}: {
  username: string;
  avatarUrl: string | null;
}) {
  const src = asset(avatarUrl);
  return (
    <Link
      href={`/u/${username}`}
      className="block size-9 shrink-0 overflow-hidden border border-border transition hover:border-accent/50"
    >
      {src ? (
        <img src={src} alt={username} className="size-full object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center bg-bg-elev font-mono text-[11px] font-bold text-text-muted">
          {username[0]?.toUpperCase()}
        </span>
      )}
    </Link>
  );
}

export default async function ThreadPage({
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
          <p className="mt-2 font-mono text-xs text-text-faint">it may have been deleted or moved.</p>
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
        <span className="max-w-[420px] truncate text-text-muted">{thread.title}</span>
      </nav>

      {/* thread header */}
      <header className="relative mb-5 overflow-hidden border border-border bg-bg-card">
        <div className="relative p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {thread.isPinned && <span className="chip chip-accent">pinned</span>}
              {thread.isLocked && <span className="chip">locked</span>}
            </div>
            <EditThreadButton
              threadId={thread.id}
              authorId={thread.author?.id ?? null}
            />
          </div>

          <h1 className="mt-3 font-sans text-2xl font-black leading-tight tracking-tight text-text sm:text-[28px]">
            {thread.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10.5px] text-text-faint">
            <Link
              href={thread.author ? `/u/${thread.author.username}` : "#"}
              className="flex items-center gap-2 text-text-muted transition hover:text-accent"
            >
              {thread.author && (
                <Avatar username={thread.author.username} avatarUrl={thread.author.avatarUrl} />
              )}
              @{thread.author?.username ?? "deleted"}
            </Link>
            {thread.author && (
              <span className=" border border-border bg-white/[0.03] px-1.5 py-0.5 text-accent">
                rep {thread.author.reputation}
              </span>
            )}
            <span className="text-border-strong">/</span>
            <span>{timeAgo(thread.createdAt)}</span>
            <span className="text-border-strong">/</span>
            <span>{thread.posts.length} posts</span>
            <span className="text-border-strong">/</span>
            <span>{thread.viewsCount} views</span>
          </div>
        </div>

        {thread.imageUrl && (
          <div className="relative border-t border-border">
            <img
              src={asset(thread.imageUrl)!}
              alt=""
              className="max-h-80 w-full object-cover"
            />
          </div>
        )}
      </header>

      {/* posts */}
      <div className="space-y-4">
        {thread.posts.map((post, index) => {
          const isOp = index === 0;
          return (
            <article
              key={post.id}
              className={`overflow-hidden border bg-bg-card ${
                isOp
                  ? "border-border-strong"
                  : "border-border"
              }`}
            >
              <div
                className={`flex items-center gap-3 border-b px-5 py-3 ${
                  isOp ? "border-border-strong bg-bg-element" : "border-border bg-bg-section"
                }`}
              >
                <Avatar
                  username={post.author.username}
                  avatarUrl={post.author.avatarUrl}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/u/${post.author.username}`}
                      className="font-mono text-[12.5px] font-bold text-text transition hover:text-accent"
                    >
                      @{post.author.username}
                    </Link>
                    {isOp && (
                      <span className="border border-border-strong px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-text">
                        OP
                      </span>
                    )}
                    <span className=" border border-border bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] text-text-faint">
                      rep {post.author.reputation}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-text-faint">
                    {timeAgo(post.createdAt)}
                    {post.isEdited && " · edited"}
                  </div>
                </div>
                <span className="font-mono text-[10px] text-text-faint">#{index + 1}</span>
              </div>
              <div className="whitespace-pre-wrap break-words px-5 py-5 font-sans text-[14px] leading-relaxed text-text/90">
                {post.content}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6">
        <ReplyForm threadId={thread.id} locked={thread.isLocked} />
      </div>
    </main>
  );
}
