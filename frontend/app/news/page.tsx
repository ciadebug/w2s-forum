import Link from "next/link";
import { api, asset } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { NewsItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const news = await api<NewsItem[]>("/api/news?limit=50").catch(() => [] as NewsItem[]);

  return (
    <main className="mx-auto max-w-[1000px] px-5 py-8 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">wire // intelligence</span>
          <h1 className="mt-2 font-sans text-3xl font-black tracking-tight text-text">
            Latest hacks &amp; research
          </h1>
          <p className="mt-2 max-w-[560px] font-sans text-sm text-text-muted">
            Community-submitted infosec news, incident reports and technical write-ups.
          </p>
        </div>
        <Link href="/news/new" className="btn btn-primary h-10 px-5">
          <span className="text-base leading-none">+</span> Submit news
        </Link>
      </div>

      <section className="panel overflow-hidden">
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="size-1.5 bg-accent" />
            <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-text-muted">
              decrypted feed
            </span>
          </div>
          <span className="font-mono text-[10px] text-text-faint">{news.length} reports</span>
        </header>

        <div className="divide-y divide-border/60">
          {news.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-sans text-sm text-text-muted">No news yet.</p>
              <Link href="/news/new" className="btn btn-primary mt-5">Publish the first story</Link>
            </div>
          ) : (
            news.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.id}`}
                className="group flex items-start gap-4 px-5 py-5 transition hover:bg-white/[0.025] sm:px-6"
              >
                <span className="flex size-11 shrink-0 items-center justify-center border border-border bg-bg-element text-text-muted transition group-hover:border-border-strong group-hover:text-text">
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                    <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M6 12L10 8L14 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip chip-accent py-0.5 text-[9px]">{item.tag ?? "news"}</span>
                    <span className="font-mono text-[10px] text-text-faint">{timeAgo(item.createdAt)}</span>
                  </div>
                  <h2 className="mt-2 font-sans text-[16px] font-bold leading-snug text-text transition group-hover:text-accent">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 font-sans text-[12.5px] leading-relaxed text-text-muted">
                    {item.content}
                  </p>
                  <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-text-faint">
                    {item.author && (
                      <>
                        {item.author.avatarUrl ? (
                          <img
                            src={asset(item.author.avatarUrl)!}
                            alt=""
                            className="size-4 object-cover ring-1 ring-border"
                          />
                        ) : (
                          <span className="flex size-4 items-center justify-center bg-bg-elev text-[8px] font-bold">
                            {item.author.username[0]?.toUpperCase()}
                          </span>
                        )}
                        <span className="text-text-muted">@{item.author.username}</span>
                        <span className="text-border-strong">/</span>
                      </>
                    )}
                    <span>{item.source ? `via ${item.source}` : item.sourceUrl ? "external source" : "original research"}</span>
                  </div>
                </div>

                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="mt-2 shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-accent"
                >
                  <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
