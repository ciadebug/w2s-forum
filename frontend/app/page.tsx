import Link from "next/link";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { NewsItem } from "@/lib/types";
import { RightPanel } from "@/components/RightPanel";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { SubmitNewsButton } from "@/components/SubmitNewsButton";
import { ForumRules } from "@/components/ForumRules";
import { Banner } from "@/components/Banner";

export const dynamic = "force-dynamic";

type Category = {
  id: string;
  name: string;
  slug: string;
  postsCount?: number;
  _count?: { threads: number };
  children: Category[];
};

function fmt(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

const ICONS: Record<string, string> = {
  vulnerabilities: "/icons/vuln.svg",
  security: "/icons/security.svg",
  malware: "/icons/malware.svg",
  software: "/icons/software.svg",
  messengers: "/icons/messengers.svg",
  cryptography: "/icons/cryptography.svg",
  reversing: "/icons/reversing.svg",
  wireless: "/icons/wireless.svg",
  anonymity: "/icons/anonymity.svg",
  network: "/icons/network.svg",
};

const SUBS: Record<string, string> = {
  vulnerabilities: "CVE · CNA · DOM · XSS",
  anonymity: "VPN · PROXY · DNS",
  security: "appsec · blue team · hardening",
  malware: "analysis · samples · detection",
  software: "tools · releases · utilities",
  messengers: "e2ee · clients · privacy",
  cryptography: "ciphers · protocols · keys",
  reversing: "ida · ghidra · binaries",
  wireless: "rf · wifi · sdr",
  network: "pivoting · infra · protocols",
};

export default async function Home() {
  const [categories, news] = await Promise.all([
    api<Category[]>("/api/categories"),
    api<NewsItem[]>("/api/news?limit=4").catch(() => [] as NewsItem[]),
  ]);

  const allRows = categories.flatMap((c) => [c, ...c.children]);
  const headline = news[0] ?? null;
  const totalThreads = allRows.reduce((sum, c) => sum + (c._count?.threads ?? 0), 0);
  const totalMessages = allRows.reduce((sum, c) => sum + (c.postsCount ?? 0), 0);

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-6 sm:px-8">
      <div className="flex items-start gap-6">
        <main className="min-w-0 flex-1 space-y-6">
          <Banner
            headline={headline}
            stats={{ sections: allRows.length, threads: totalThreads, messages: totalMessages }}
          />

          {/* ================= LIVE FEED ================= */}
          <section className="panel overflow-hidden">
            <header className="panel-head">
              <div>
                <span className="eyebrow">live feed // intel</span>
                <h2 className="mt-1.5 font-sans text-lg font-bold tracking-tight text-text">
                  Latest hacks &amp; research
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <SubmitNewsButton />
                <Link href="/news" className="btn h-8 px-3 text-[11px]">
                  View all
                </Link>
              </div>
            </header>

            <div className="divide-y divide-border/70">
              {news.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <span className="mx-auto mb-3 flex size-12 items-center justify-center border border-border bg-bg-element text-text-faint">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M6 12L10 8L14 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                  <p className="font-sans text-sm text-text-muted">The wire is quiet. No intel yet.</p>
                  <Link href="/news/new" className="mt-2 inline-block font-mono text-xs font-bold text-accent hover:text-accent-hover">
                    publish the first report →
                  </Link>
                </div>
              ) : (
                news.map((item, index) => (
                  <a
                    key={item.id}
                    href={`/news/${item.id}`}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.025] sm:px-6"
                  >
                    <span className="hidden w-6 shrink-0 font-mono text-[11px] text-text-faint sm:block">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex size-10 shrink-0 items-center justify-center border border-border bg-bg-element text-text-muted transition group-hover:border-accent/30 group-hover:text-accent">
                      <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                        <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M6 12L10 8L14 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-sans text-[15px] font-semibold text-text transition group-hover:text-accent">
                        {item.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] text-text-faint">
                        <span className=" border border-border bg-white/[0.03] px-1.5 py-0.5 font-semibold text-text-muted">
                          {item.tag ?? "news"}
                        </span>
                        {item.author && <span>@{item.author.username}</span>}
                        <span className="text-border-strong">/</span>
                        <span>{timeAgo(item.createdAt)}</span>
                      </div>
                    </div>

                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      className="shrink-0 text-text-faint opacity-0 transition group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100"
                    >
                      <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                ))
              )}
            </div>
          </section>

          {/* ================= SECTIONS ================= */}
          <section id="sections" className="panel scroll-mt-24 overflow-hidden">
            <CollapsibleSection title="Underground" count={`${allRows.length} sections`} eyebrow="directory // topics">
              <div>
                {categories.map((parent) => {
                  const parentThreads = parent._count?.threads ?? 0;
                  const parentMessages = parent.postsCount ?? 0;

                  return (
                    <div key={parent.id} className="border-b border-border/70 last:border-b-0">
                      <a
                        href={`/forum/${parent.id}`}
                        className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.025] sm:px-6"
                      >
                        <span className="relative flex size-11 shrink-0 items-center justify-center border border-border bg-bg-element transition group-hover:border-border-strong">
                          <img
                            src={ICONS[parent.slug] ?? "/icons/network.svg"}
                            alt=""
                            className="size-5 opacity-60 transition group-hover:opacity-100"
                          />
                          <span className="absolute inset-0 bg-white/[0.03] opacity-0 transition group-hover:opacity-100" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-sans text-[15px] font-semibold text-text transition group-hover:text-accent">
                            {parent.name}
                          </span>
                          <span className="mt-0.5 block truncate font-mono text-[10.5px] text-text-faint">
                            {SUBS[parent.slug] ?? "discussions · research · tools"}
                          </span>
                        </span>

                        <div className="hidden items-center gap-8 font-mono text-[11px] sm:flex">
                          <span className="w-14 text-right">
                            <span className="block text-[9px] uppercase tracking-[0.16em] text-text-faint">topics</span>
                            <span className="mt-0.5 block font-bold text-text">{fmt(parentThreads)}</span>
                          </span>
                          <span className="w-16 text-right">
                            <span className="block text-[9px] uppercase tracking-[0.16em] text-text-faint">messages</span>
                            <span className="mt-0.5 block font-bold text-text">{fmt(parentMessages)}</span>
                          </span>
                        </div>

                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                          className="hidden shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-accent sm:block"
                        >
                          <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </a>

                      {parent.children.length > 0 && (
                        <div className="grid gap-px border-t border-border/60 bg-border/40 sm:grid-cols-2">
                          {parent.children.map((child) => (
                            <a
                              key={child.id}
                              href={`/forum/${child.id}`}
                              className="group flex items-center justify-between gap-3 bg-bg-card px-5 py-3 pl-8 transition hover:bg-bg-element sm:px-6 sm:pl-20"
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span className="size-1.5 shrink-0 bg-text-faint transition group-hover:bg-accent" />
                                <span className="truncate font-mono text-[11.5px] font-semibold text-text-muted transition group-hover:text-text">
                                  {child.name}
                                </span>
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-text-faint">
                                {fmt(child._count?.threads ?? 0)} th
                              </span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CollapsibleSection>
          </section>

          <ForumRules />
        </main>

        <RightPanel />
      </div>
    </div>
  );
}
