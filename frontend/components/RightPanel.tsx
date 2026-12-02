"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

type Role = {
  name: string;
  slug: string;
  color: string | null;
  isAdmin: boolean;
  isModerator: boolean;
};

type StaffUser = {
  id: string;
  username: string;
  avatarUrl: string | null;
  online: boolean;
  role: Role | null;
};

type OnlineUser = {
  id: string;
  username: string;
  avatarUrl: string | null;
};

type RecentTopic = {
  id: string;
  title: string;
  category: { name: string; slug: string } | null;
  lastPostAt: string;
  replies: number;
};

type SidebarData = {
  administration: StaffUser[];
  statistics: {
    users: number;
    topics: number;
    messages: number;
    peakOnline: number;
  };
  online: {
    count: number;
    users: OnlineUser[];
  };
  recentTopics: RecentTopic[];
};

function fmt(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function RightPanel() {
  const [data, setData] = useState<SidebarData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;

    const load = async () => {
      try {
        const next = await api<SidebarData>("/api/stats/sidebar");
        if (alive) {
          setData(next);
          setFailed(false);
        }
      } catch {
        if (alive) setFailed(true);
      }
    };

    void load();
    const timer = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <aside className="sticky top-[88px] hidden w-[330px] shrink-0 border border-border bg-bg-card xl:block">
      {/* recent topics */}
      <section className="border-b border-border">
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-text">
            Recent topics
          </h3>
          <Link href="/" className="font-mono text-[10px] text-text-faint hover:text-text">
            all →
          </Link>
        </header>

        {!data ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse space-y-2">
                <div className="h-3 w-full bg-bg-elev" />
                <div className="h-3 w-24 bg-bg-elev" />
              </div>
            ))}
          </div>
        ) : data.recentTopics.length === 0 ? (
          <p className="px-5 py-4 font-mono text-[11px] text-text-faint">No topics yet</p>
        ) : (
          <ul className="divide-y divide-border">
            {data.recentTopics.map((topic, index) => (
              <li key={topic.id}>
                <Link
                  href={`/threads/${topic.id}`}
                  className="flex gap-3 px-5 py-3 transition hover:bg-bg-element"
                >
                  <span className="font-mono text-[10px] font-bold text-text-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-sans text-[12.5px] font-semibold text-text">
                      {topic.title}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] text-text-faint">
                      <span>{topic.category?.name ?? "general"}</span>
                      <span>/</span>
                      <span>{timeAgo(topic.lastPostAt)}</span>
                      <span>/</span>
                      <span>{topic.replies} replies</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* statistics — strict list */}
      <section className="border-b border-border">
        <header className="border-b border-border px-5 py-3.5">
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-text">
            Statistics
          </h3>
        </header>

        <dl className="font-mono text-[11px]">
          {[
            { label: "Members", value: data?.statistics.users },
            { label: "Topics", value: data?.statistics.topics },
            { label: "Messages", value: data?.statistics.messages },
            { label: "Peak online", value: data?.statistics.peakOnline },
            { label: "Online now", value: data?.online.count },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between border-b border-border px-5 py-2.5 last:border-b-0"
            >
              <dt className="text-text-muted">{stat.label}</dt>
              <dd className="font-bold text-text">{stat.value === undefined ? "—" : fmt(stat.value)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* administration */}
      <section className="border-b border-border">
        <header className="border-b border-border px-5 py-3.5">
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-text">
            Administration
          </h3>
        </header>

        {!data ? (
          <div className="space-y-3 p-5">
            {[0, 1].map((i) => (
              <div key={i} className="flex animate-pulse items-center justify-between">
                <div className="h-3.5 w-24 bg-bg-elev" />
                <div className="h-3.5 w-14 bg-bg-elev" />
              </div>
            ))}
          </div>
        ) : data.administration.length === 0 ? (
          <p className="px-5 py-4 font-mono text-[11px] text-text-faint">No staff yet</p>
        ) : (
          <ul className="divide-y divide-border">
            {data.administration.map((user) => (
              <li key={user.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                <Link
                  href={`/u/${user.username}`}
                  className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-text-muted hover:text-text"
                >
                  <span className={`size-1.5 ${user.online ? "bg-text" : "bg-text-faint"}`} />
                  <span className="truncate">@{user.username}</span>
                </Link>
                <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-text-faint">
                  {user.role?.name ?? "Staff"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* online — text list */}
      <section>
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-text">
            Online now
          </h3>
          <span className="font-mono text-[10px] text-text-faint">
            {data ? data.online.count : "—"}
          </span>
        </header>

        <div className="px-5 py-4">
          {!data ? (
            <div className="space-y-2">
              <div className="h-3 w-full animate-pulse bg-bg-elev" />
              <div className="h-3 w-2/3 animate-pulse bg-bg-elev" />
            </div>
          ) : data.online.users.length === 0 ? (
            <p className="font-mono text-[11px] text-text-faint">No one is online</p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-text-muted">
              {data.online.users.map((user, index) => (
                <span key={user.id} className="flex items-center gap-2">
                  {index > 0 && <span className="text-text-faint">,</span>}
                  <Link href={`/u/${user.username}`} className="hover:text-text">
                    @{user.username}
                  </Link>
                </span>
              ))}
              {data.online.count > data.online.users.length && (
                <span className="text-text-faint">
                  +{data.online.count - data.online.users.length} more
                </span>
              )}
            </div>
          )}

          {failed && (
            <p className="mt-3 font-mono text-[10px] text-text-faint">
              could not refresh presence data
            </p>
          )}
        </div>
      </section>
    </aside>
  );
}
