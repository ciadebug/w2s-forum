import Link from "next/link";
import { api, asset } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { NewsItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await api<NewsItem>(`/api/news/${encodeURIComponent(id)}`).catch(
    () => null,
  );

  if (!item) {
    return (
      <main className="mx-auto max-w-[900px] px-5 py-16 sm:px-8">
        <div className="panel px-6 py-16 text-center">
          <h1 className="font-sans text-xl font-bold text-text">News item not found</h1>
          <p className="mt-2 font-mono text-xs text-text-faint">the report may have been removed.</p>
          <Link href="/news" className="btn btn-primary mt-6">← Back to news</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[900px] px-5 py-6 sm:px-8">
      <nav className="mb-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-faint">
        <Link href="/" className="transition hover:text-accent">forum</Link>
        <span className="text-border-strong">/</span>
        <Link href="/news" className="transition hover:text-accent">news</Link>
        <span className="text-border-strong">/</span>
        <span className="max-w-[420px] truncate text-text-muted">{item.title}</span>
      </nav>

      <article className="relative overflow-hidden border border-border bg-bg-card">
        <header className="relative border-b border-border px-6 py-7 sm:px-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="chip chip-accent">{item.tag ?? "news"}</span>
            <span className="chip">report</span>
            <span className="font-mono text-[10px] text-text-faint">{timeAgo(item.createdAt)}</span>
          </div>

          <h1 className="max-w-[720px] font-sans text-3xl font-black leading-tight tracking-tight text-text sm:text-[36px]">
            {item.title}
          </h1>

          {item.author && (
            <div className="mt-5 flex items-center gap-3">
              <Link
                href={`/u/${item.author.username}`}
                className="group flex items-center gap-2.5"
              >
                {item.author.avatarUrl ? (
                  <img
                    src={asset(item.author.avatarUrl)!}
                    alt=""
                    className="size-8 object-cover ring-1 ring-border group-hover:ring-accent/50"
                  />
                ) : (
                  <span className="flex size-8 items-center justify-center bg-bg-elev font-mono text-[11px] font-bold text-text-muted ring-1 ring-border">
                    {item.author.username[0]?.toUpperCase()}
                  </span>
                )}
                <span>
                  <span className="block font-mono text-[11.5px] font-semibold text-text group-hover:text-accent">
                    @{item.author.username}
                  </span>
                  <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-text-faint">
                    contributing researcher
                  </span>
                </span>
              </Link>
            </div>
          )}
        </header>

        <div className="whitespace-pre-wrap break-words px-6 py-7 font-sans text-[14.5px] leading-[1.8] text-text/90 sm:px-8">
          {item.content}
        </div>

        {item.sourceUrl && (
          <footer className="border-t border-border px-6 py-4 sm:px-8">
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn h-9"
            >
              {item.source ? `Source: ${item.source}` : "External source"} ↗
            </a>
          </footer>
        )}
      </article>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/news" className="btn h-9">← All news</Link>
        <Link href="/news/new" className="btn btn-primary h-9">Submit news →</Link>
      </div>
    </main>
  );
}
