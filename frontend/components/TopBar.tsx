"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { fetchMe, asset, type Me } from "@/lib/api";

const NAV = [
  { href: "/", label: "Forum", exact: true },
  { href: "/news", label: "News" },
  { href: "/cybersec", label: "CyberSec" },
  { href: "/faq", label: "FAQ" },
];

export function TopBar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refresh = () => fetchMe().then((u) => setMe(u));
    window.addEventListener("me:updated", refresh);
    return () => window.removeEventListener("me:updated", refresh);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetchMe().then((user) => {
      setMe(user);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function logout() {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("me:updated"));
    window.location.href = "/login";
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b border-border bg-black transition-colors ${
        scrolled ? "border-border-strong" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
        {/* brand */}
        <div className="flex items-center gap-7">
          <Link href="/" className="group flex items-center gap-3">
            <span className="relative flex size-9 items-center justify-center border border-border-strong bg-black font-mono text-sm font-bold text-text">
              &gt;_
            </span>
            <span className="flex flex-col leading-none">
              <span className="flex items-center gap-1.5 font-mono text-[15px] font-bold tracking-tight text-text">
                w2s<span className="text-accent">.</span>community
              </span>
              <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.24em] text-text-faint group-hover:text-text-muted">
                infosec underground
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex">
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3 py-2 font-mono text-[12px] font-semibold transition-colors ${
                    active
                      ? "text-text"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  {active && (
                    <span className="absolute inset-x-3 bottom-0 h-px bg-text" />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* actions */}
        <div className="flex items-center gap-2.5">
          <label className="group relative hidden xl:block">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-faint group-focus-within:text-text"
            >
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              placeholder="Search threads, CVE, users…"
              className="h-9 w-72 border border-border bg-bg-input pl-9 pr-12 font-mono text-[12px] text-text placeholder:text-text-faint outline-none transition focus:border-border-strong focus:bg-black"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 border border-border bg-bg-element px-1.5 py-0.5 font-mono text-[9px] font-bold text-text-faint">
              /
            </kbd>
          </label>

          <button
            className="relative flex size-9 items-center justify-center border border-border bg-bg-element text-text-muted transition hover:border-border-strong hover:text-text"
            aria-label="Notifications"
          >
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
              <path d="M7 1.5C4.8 1.5 3.2 3.2 3.2 5.4V8L2 10H12L10.8 8V5.4C10.8 3.2 9.2 1.5 7 1.5Z" stroke="currentColor" strokeWidth="1.3" />
              <path d="M5.8 12C6.2 12.6 7.8 12.6 8.2 12" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            <span className="absolute right-2 top-2 size-1.5 bg-text-muted" />
          </button>

          {loading ? (
            <div className="h-9 w-32 animate-pulse bg-bg-elev" />
          ) : me ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 border border-border bg-bg-element py-1 pl-1 pr-3 transition hover:border-border-strong hover:bg-bg-elev"
                title={`Account menu for @${me.username}`}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {me.avatarUrl ? (
                  <img
                    src={asset(me.avatarUrl)!}
                    alt={me.username}
                    className="size-7 object-cover ring-1 ring-border"
                  />
                ) : (
                  <span className="flex size-7 items-center justify-center bg-bg-elev font-mono text-[11px] font-bold text-text ring-1 ring-border">
                    {me.username[0].toUpperCase()}
                  </span>
                )}
                <span className="hidden font-mono text-[11px] font-bold text-text sm:block">@{me.username}</span>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="none"
                  className={`text-text-faint transition-transform ${menuOpen ? "rotate-180" : ""}`}
                >
                  <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden border border-border bg-bg-card"
                >
                  <div className="border-b border-border bg-black px-4 py-3">
                    <div className="font-mono text-xs font-bold text-text">@{me.username}</div>
                    <div className="truncate font-mono text-[11px] text-text-faint">{me.email}</div>
                    <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] text-text-muted">
                      <span className="size-1 bg-text-muted" /> authenticated
                    </div>
                  </div>

                  <div className="p-1.5">
                    {[
                      { href: `/u/${me.username}`, label: "My profile" },
                      { href: "/settings", label: "Settings" },
                      { href: "/news/new", label: "Submit news" },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 font-mono text-[12px] text-text-muted transition hover:bg-bg-elev hover:text-text"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>

                  <div className="border-t border-border p-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={logout}
                      className="block w-full px-3 py-2 text-left font-mono text-[12px] font-bold text-danger transition hover:bg-danger/10"
                    >
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn h-9 px-3.5 text-[11px]">
                Log in
              </Link>
              <Link href="/register" className="btn btn-primary h-9 px-3.5 text-[11px]">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
