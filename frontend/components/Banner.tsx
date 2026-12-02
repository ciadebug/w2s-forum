import Link from "next/link";
import { timeAgo } from "@/lib/format";
import type { NewsItem } from "@/lib/types";

export function Banner({
  headline,
  stats,
}: {
  headline: NewsItem | null;
  stats: { sections: number; threads: number; messages: number };
}) {
  return (
    <section className="relative overflow-hidden border border-border bg-bg-card">
      <div className="grid lg:grid-cols-[1.12fr_0.88fr]">
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="chip">
              <span className="size-1.5 bg-text-muted" />
              live network
            </span>
            <span className="chip">est. 2026</span>
            <span className="chip">invite-only culture</span>
          </div>

          <h1 className="max-w-[620px] font-sans text-[34px] font-black leading-[1.03] tracking-[-0.03em] text-white sm:text-[46px]">
            Where hackers share{" "}
            <span className="text-text-muted">signal, not noise.</span>
          </h1>

          <p className="mt-4 max-w-[540px] font-sans text-[14px] leading-relaxed text-text-muted sm:text-[15px]">
            A research-first infosec community for vulnerability hunters, reversers and
            privacy engineers. Drop a write-up, break a target, document everything.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Link href="#sections" className="btn btn-primary h-10 px-5">
              Browse sections
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/news/new" className="btn h-10 px-5">
              Submit research
            </Link>
            <span className="ml-1 hidden font-mono text-[11px] text-text-faint sm:inline">
              $ join --anonymous
            </span>
          </div>

          <div className="mt-8 grid max-w-[460px] grid-cols-3 divide-x divide-border border-t border-border pt-5">
            {[
              { label: "sections", value: stats.sections },
              { label: "threads", value: stats.threads },
              { label: "messages", value: stats.messages },
            ].map((s) => (
              <div key={s.label} className="px-4 first:pl-0">
                <div className="font-mono text-xl font-bold text-text">
                  {s.value >= 1000 ? `${(s.value / 1000).toFixed(1)}K` : s.value}
                </div>
                <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-text-faint">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* terminal / featured intel */}
        <div className="relative border-t border-border bg-black p-6 lg:flex lg:flex-col lg:justify-between lg:border-l lg:border-t-0">
          <div className="border border-border bg-bg-news">
            <div className="flex items-center gap-1.5 border-b border-border px-3.5 py-2.5">
              <span className="size-2 border border-border-strong" />
              <span className="size-2 border border-border-strong" />
              <span className="size-2 border border-border-strong" />
              <span className="ml-2 font-mono text-[10px] text-text-faint">w2s@underground:~</span>
            </div>
            <div className="space-y-1.5 px-4 py-4 font-mono text-[11.5px] leading-relaxed">
              <p><span className="text-text-muted">$</span> <span className="text-text">whoami</span></p>
              <p className="text-text-faint">guest // clearance: read-only</p>
              <p><span className="text-text-muted">$</span> <span className="text-text">./feed --latest</span></p>
              <p className="text-text-faint">loading encrypted stream…</p>
              <p className="text-text-muted">[ok] 4 new intel reports</p>
              <p className="text-text-faint">ciphers: x25519 · chacha20 · ed25519</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="eyebrow">featured intel</span>
              <Link href="/news" className="font-mono text-[10px] text-text-faint hover:text-text">
                all →
              </Link>
            </div>
            {headline ? (
              <Link href={`/news/${headline.id}`} className="group block border border-border bg-bg-card p-4 transition hover:border-border-strong hover:bg-bg-element">
                <div className="mb-2 flex items-center gap-2 font-mono text-[10px]">
                  <span className="border border-border px-1.5 py-0.5 font-bold uppercase tracking-wider text-text-muted">
                    {headline.tag ?? "News"}
                  </span>
                  <span className="text-text-faint">{timeAgo(headline.createdAt)}</span>
                </div>
                <p className="line-clamp-2 font-sans text-sm font-bold leading-snug text-text group-hover:text-white">
                  {headline.title}
                </p>
              </Link>
            ) : (
              <div className="border border-dashed border-border bg-bg-card p-4 font-mono text-[11px] text-text-faint">
                no intel yet — be the first to publish.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
