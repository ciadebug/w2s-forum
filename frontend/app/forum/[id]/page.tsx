import Link from "next/link";
import { api, asset } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { CategorySummary, ThreadSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [category, threads] = await Promise.all([
    api<CategorySummary>(`/api/categories/${encodeURIComponent(id)}`).catch(() => null),
    api<ThreadSummary[]>(`/api/threads?category=${encodeURIComponent(id)}`).catch(
      () => [] as ThreadSummary[],
    ),
  ]);

  if (!category) {
    return (
      <main className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="panel px-6 py-16 text-center">
          <h1 className="font-sans text-xl font-bold text-text">Section not found</h1>
          <p className="mt-2 font-mono text-xs text-text-faint">the route may have been moved or purged.</p>
          <Link href="/" className="btn btn-primary mt-6">
            ← Back to forum
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1320px] px-5 py-6 sm:px-8">
      {/* breadcrumbs */}
      <nav className="mb-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-faint">
        <Link href="/" className="transition hover:text-accent">forum</Link>
        <span className="text-border-strong">/</span>
        {category.parent && (
          <>
            <Link href={`/forum/${category.parent.id}`} className="transition hover:text-accent">
              {category.parent.name}
            </Link>
            <span className="text-border-strong">/</span>
          </>
        )}
        <span className="text-text-muted">{category.name}</span>
      </nav>

      {/* header */}
      <section className="relative mb-5 overflow-hidden border border-border bg-bg-card">
        <div className="relative flex flex-wrap items-start justify-between gap-5 p-6 sm:p-8">
          <div className="flex min-w-0 items-start gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center border border-border-strong bg-bg-element">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-text-muted">
                <path d="M4 7l8-4 8 4-8 4-8-4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M4 12l8 4 8-4M4 17l8 4 8-4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0">
              <span className="eyebrow">section // {category.slug}</span>
              <h1 className="mt-2 font-sans text-2xl font-black tracking-tight text-text sm:text-3xl">
                {category.name}
              </h1>
              <p className="mt-2 max-w-[620px] font-sans text-sm leading-relaxed text-text-muted">
                {category.description ?? "Deep technical discussions, research and tooling."}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="chip">
                  <span className="text-text-faint">topics</span>
                  <span className="font-bold text-text">{category._count.threads}</span>
                </span>
                <span className="chip">
                  <span className="text-text-faint">messages</span>
                  <span className="font-bold text-text">{category.postsCount}</span>
                </span>
                <span className="chip chip-accent">open • moderated</span>
              </div>
            </div>
          </div>

          <Link href={`/forum/${category.id}/new`} className="btn btn-primary h-10 px-5">
            <span className="text-base leading-none">+</span> New thread
          </Link>
        </div>

        {category.children.length > 0 && (
          <div className="relative flex flex-wrap gap-2 border-t border-border/70 px-6 py-4 sm:px-8">
            <span className="mr-1 self-center font-mono text-[9.5px] uppercase tracking-[0.16em] text-text-faint">
              subsections
            </span>
            {category.children.map((child) => (
              <Link
                key={child.id}
                href={`/forum/${child.id}`}
                className="group flex items-center gap-2 border border-border bg-bg-element px-3 py-1.5 font-mono text-[11px] font-semibold text-text-muted transition hover:border-border-strong hover:text-text"
              >
                {child.name}
                <span className="bg-bg-elev px-1.5 py-0.5 text-[9px] text-text-faint group-hover:text-text">
                  {child._count.threads}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* thread list */}
      <section className="panel overflow-hidden">
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <h2 className="font-sans text-sm font-bold text-text">Threads</h2>
            <span className=" border border-border bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9.5px] text-text-faint">
              {threads.length}
            </span>
          </div>
          <div className="hidden items-center gap-10 font-mono text-[9px] uppercase tracking-[0.16em] text-text-faint sm:flex">
            <span className="w-12 text-right">replies</span>
            <span className="w-12 text-right">views</span>
          </div>
        </header>

        <div className="divide-y divide-border/60">
          {threads.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-sans text-sm text-text-muted">No topics in this section yet.</p>
              <Link
                href={`/forum/${category.id}/new`}
                className="btn btn-primary mt-5"
              >
                Create the first topic
              </Link>
            </div>
          ) : (
            threads.map((thread) => (
              <Link
                key={thread.id}
                href={`/threads/${thread.id}`}
                className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.025] sm:px-6"
              >
                <span className="relative hidden size-9 shrink-0 items-center justify-center overflow-hidden border border-border bg-bg-elev font-mono text-[11px] font-bold text-text-muted sm:flex">
                  {thread.author?.avatarUrl ? (
                    <img src={asset(thread.author.avatarUrl)!} alt="" className="size-full object-cover" />
                  ) : (
                    (thread.author?.username?.[0] ?? "?").toUpperCase()
                  )}
                  <span className="absolute inset-0 ring-1 ring-inset ring-white/5" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {thread.isPinned && (
                      <span className="border border-border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-text-muted">pinned</span>
                    )}
                    {thread.isLocked && (
                      <span className="chip px-1.5 py-0.5 text-[9px]">locked</span>
                    )}
                    <h2 className="truncate font-sans text-[14.5px] font-semibold text-text transition group-hover:text-accent">
                      {thread.title}
                    </h2>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] text-text-faint">
                    <span className="text-text-muted">@{thread.author?.username ?? "deleted"}</span>
                    <span className="text-border-strong">/</span>
                    <span>{timeAgo(thread.createdAt)}</span>
                    {thread.lastPostAt && (
                      <>
                        <span className="text-border-strong">/</span>
                        <span className="text-text-muted">last {timeAgo(thread.lastPostAt)}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="hidden shrink-0 items-center gap-10 font-mono sm:flex">
                  <span className="w-12 text-right text-sm font-bold text-text">{thread._count.posts}</span>
                  <span className="w-12 text-right text-sm font-bold text-text-muted">
                    {thread.viewsCount >= 1000 ? `${(thread.viewsCount / 1000).toFixed(1)}K` : thread.viewsCount}
                  </span>
                </div>

                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-text"
                >
                  <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
