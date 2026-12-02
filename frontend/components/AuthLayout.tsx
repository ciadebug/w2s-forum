export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1100px] items-center px-5 py-10 sm:px-8">
      <div className="relative grid w-full overflow-hidden border border-border bg-bg-card md:grid-cols-[0.92fr_1fr]">
        {/* brand panel */}
        <div className="relative hidden flex-col justify-between border-r border-border bg-black p-8 md:flex">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center border border-border-strong bg-black font-mono text-sm font-bold text-text">
                &gt;_
              </span>
              <div>
                <div className="font-mono text-sm font-bold tracking-tight text-text">
                  w2s<span className="text-accent">.</span>community
                </div>
                <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-text-faint">
                  infosec underground
                </div>
              </div>
            </div>

            <p className="mt-8 max-w-[300px] font-sans text-[15px] leading-relaxed text-text-muted">
              Research-first information security community. Exploits, reversing,
              cryptography and anonymity — documented, discussed, verified.
            </p>

            <div className="mt-8 border border-border bg-bg-news">
              <div className="flex items-center gap-1.5 border-b border-border px-3.5 py-2.5">
                <span className="size-2 border border-border-strong" />
                <span className="size-2 border border-border-strong" />
                <span className="size-2 border border-border-strong" />
                <span className="ml-2 font-mono text-[9.5px] text-text-faint">guest@w2s:~</span>
              </div>
              <div className="space-y-1.5 px-4 py-4 font-mono text-[11px] leading-relaxed">
                <p><span className="text-text-muted">$</span> <span className="text-text">whoami</span></p>
                <p className="text-text-faint">guest // clearance: read-only</p>
                <p><span className="text-text-muted">$</span> <span className="text-text">./join --invite</span></p>
                <p className="text-text-faint">handshake: x25519 · verifying…</p>
                <p className="text-text-muted">access: granted_</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-text-faint">
            <div className="flex items-center gap-2">
              <span className="size-1.5 bg-text-muted" />
              end-to-end encrypted
            </div>
            <div>est. 2026 · 14,092 researchers</div>
          </div>
        </div>

        {/* form panel */}
        <div className="relative p-7 sm:p-10">
          <div className="mb-7">
            <span className="eyebrow">auth // secure channel</span>
            <h1 className="mt-2.5 font-sans text-2xl font-black tracking-tight text-text">{title}</h1>
            <p className="mt-1.5 font-sans text-[13px] text-text-muted">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
