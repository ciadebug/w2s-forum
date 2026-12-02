import { api, asset } from "@/lib/api";
import { EditProfileButton } from "@/components/EditProfileButton";

export const dynamic = "force-dynamic";

type ThreadItem = {
  id: string;
  title: string;
  createdAt: string;
  category: { name: string; slug: string } | null;
  _count: { posts: number };
};

type Profile = {
  id: string;
  username: string;
  tagline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  reputation: number;
  createdAt: string;
  lastActivity: string | null;
  roles: { role: { name: string; slug: string; color: string | null } }[];
  _count: { posts: number; threads: number; followers: number; following: number };
  threads: ThreadItem[];
};

function fmt(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

function timeAgo(date: string): string {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} d ago`;
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-bg-card px-4 py-4 text-center">
      <div className="font-mono text-lg font-bold text-text">{fmt(value)}</div>
      <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-text-faint">{label}</div>
    </div>
  );
}

const SOCIALS = [
  {
    name: "Signal",
    href: "#",
    icon: (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <path d="M7 1C3.7 1 1 3.5 1 6.6c0 1.8.9 3.4 2.3 4.4L3 13l2.2-1.1c.6.2 1.2.3 1.8.3 3.3 0 6-2.5 6-5.6S10.3 1 7 1Z" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    name: "Viber",
    href: "#",
    icon: (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <path d="M3 2h8a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H6l-3 2V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.2" />
        <path d="M5 5.5c.5 2 1.5 3 3.5 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Telegram",
    href: "#",
    icon: (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <path d="M12.5 2L1.5 6.5l3.5 1.5L12 3l-5 6.5L9.5 12l3-10Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: "Matrix",
    href: "#",
    icon: (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <path d="M3 1v12M11 1v12M3 4h8M3 10h8" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    ),
  },
];

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user: Profile = await api(`/api/users/${username}`);

  return (
    <div className="mx-auto max-w-[1320px] space-y-5 px-5 py-6 sm:px-8">
      {/* ======= КАРТОЧКА ПРОФИЛЯ ======= */}
      <section className="relative overflow-hidden border border-border bg-bg-card">
        {/* Баннер */}
        <div className="relative h-48 bg-bg-element">
          {user.bannerUrl ? (
            <img src={asset(user.bannerUrl)!} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-black" />
          )}
        </div>

        <div className="relative px-5 pb-6 sm:px-8">
          {/* Аватар + кнопки */}
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="relative z-10 size-24 overflow-hidden border-4 border-bg-card bg-bg-elev">
              {user.avatarUrl ? (
                <img src={asset(user.avatarUrl)!} className="size-full object-cover" alt="" />
              ) : (
                <span className="flex size-full items-center justify-center bg-bg-elev font-mono text-3xl font-bold text-text-muted">
                  {user.username[0].toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 pb-1">
              <EditProfileButton username={user.username} />
              <button className="btn h-9">Message</button>
              <button className="btn btn-primary h-9">Follow</button>
            </div>
          </div>

          {/* Ник + tagline */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-sans text-2xl font-black tracking-tight text-text">@{user.username}</h1>
              {user.roles.map((r) => (
                <span
                  key={r.role.slug}
                  className="border border-border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-text-muted"
                >
                  {r.role.name}
                </span>
              ))}
            </div>

            {user.tagline && (
              <span className="mt-2.5 inline-block border border-border-strong px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-text">
                {user.tagline}
              </span>
            )}

            {user.bio && (
              <p className="mt-3 max-w-[680px] font-sans text-[13px] leading-relaxed text-text-muted">{user.bio}</p>
            )}
          </div>

          {/* Даты */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10.5px] text-text-faint">
            <span>
              joined <b className="font-semibold text-text-muted">
                {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
              </b>
            </span>
            <span className="text-border-strong">/</span>
            <span>
              last online <b className="font-semibold text-text-muted">{user.lastActivity ? timeAgo(user.lastActivity) : "unknown"}</b>
            </span>
            <span className="text-border-strong">/</span>
            <span>
              reputation <b className="font-semibold text-text">{user.reputation}</b>
            </span>
          </div>

          {/* Статистика */}
          <div className="mt-5 grid grid-cols-2 border border-border sm:grid-cols-4 sm:divide-x sm:divide-border">
            <Stat label="Posts" value={user._count.posts} />
            <Stat label="Messages" value={0} />
            <Stat label="Followers" value={user._count.followers} />
            <Stat label="Following" value={user._count.following} />
          </div>

          {/* Соцсети */}
          <div className="mt-5 flex flex-wrap gap-2">
            {SOCIALS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                className="flex items-center gap-2 border border-border bg-bg-element px-3 py-1.5 font-mono text-[10.5px] font-semibold text-text-muted transition hover:border-border-strong hover:text-text"
              >
                {s.icon}
                {s.name}
              </a>
            ))}
            <a
              href="#"
              className="flex items-center gap-2 border border-border-strong bg-transparent px-3 py-1.5 font-mono text-[10.5px] font-bold text-text transition hover:bg-bg-elev"
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <circle cx="5" cy="5" r="3" stroke="currentColor" strokeWidth="1.2" />
                <path d="M7.5 7.5L12 12M10 10l1.5-1M11.5 11.5l1-1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              PGP key
            </a>
          </div>
        </div>
      </section>

      {/* ======= ТЕМЫ ПОЛЬЗОВАТЕЛЯ ======= */}
      <section className="panel overflow-hidden">
        <header className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <span className="eyebrow">activity // topics</span>
            <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Topics by @{user.username}</h2>
          </div>
          <span className="font-mono text-[10px] text-text-faint">{user._count.threads} total</span>
        </header>
        <div className="divide-y divide-border/60">
          {user.threads.map((t) => (
            <a
              key={t.id}
              href={`/threads/${t.id}`}
              className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.025] sm:px-6"
            >
              <span className="size-1.5 shrink-0 bg-text-faint transition group-hover:bg-accent" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-sans text-[13.5px] font-semibold text-text transition group-hover:text-accent">
                  {t.title}
                </span>
                <span className="mt-1 block font-mono text-[10px] text-text-faint">
                  {t.category?.name ?? "—"} <span className="text-border-strong">/</span> {timeAgo(t.createdAt)}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[10.5px] text-text-muted">{t._count.posts} replies</span>
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="shrink-0 text-text-faint transition group-hover:text-accent">
                <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          ))}
          {user.threads.length === 0 && (
            <div className="px-6 py-12 text-center font-sans text-sm text-text-muted">
              No topics yet
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
