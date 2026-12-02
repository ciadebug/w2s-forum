"use client";

import { useState } from "react";

interface CollapsibleSectionProps {
  title: string;
  count?: string;
  eyebrow?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function CollapsibleSection({
  title,
  count,
  eyebrow,
  children,
  defaultOpen = true,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section>
      <header className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <div className="mt-1.5 flex items-center gap-2.5">
            <h2 className="font-sans text-lg font-bold tracking-tight text-text">{title}</h2>
            {count && (
              <span className=" border border-border bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] font-semibold text-text-faint">
                {count}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex size-8 shrink-0 items-center justify-center border border-border bg-bg-element text-text-muted transition hover:border-border-strong hover:text-text"
          aria-label={isOpen ? "Collapse" : "Expand"}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className={`transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`}
          >
            <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </header>

      {isOpen && <div className="border-t border-border/70">{children}</div>}
    </section>
  );
}
