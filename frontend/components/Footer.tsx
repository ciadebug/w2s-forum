import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border/70">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center border border-border-strong bg-black font-mono text-sm font-bold text-text">
            &gt;_
          </span>
          <div>
            <div className="font-mono text-sm font-bold tracking-wide text-text">
              W2S<span className="text-accent">.</span>COMMUNITY
            </div>
            <div className="font-mono text-[11px] text-text-faint">
              infosec research • reversing • anonymity
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
          <Link href="/" className="hover:text-accent">Forum</Link>
          <Link href="/news" className="hover:text-accent">News</Link>
          <Link href="/faq" className="hover:text-accent">FAQ</Link>
          <Link href="/settings" className="hover:text-accent">Settings</Link>
        </nav>

        <div className="flex items-center gap-3 font-mono text-[11px] text-text-faint">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 bg-text-muted" />
            all systems operational
          </span>
          <span className="text-border-strong">/</span>
          <span>© 2026 W2S</span>
        </div>
      </div>
    </footer>
  );
}
