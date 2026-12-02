import Link from "next/link";
import { NewsForm } from "@/components/NewsForm";

export default function NewNewsPage() {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-6 sm:px-8">
      <nav className="mb-4 flex items-center gap-2 font-mono text-[11px] text-text-faint">
        <Link href="/" className="transition hover:text-accent">forum</Link>
        <span className="text-border-strong">/</span>
        <Link href="/news" className="transition hover:text-accent">news</Link>
        <span className="text-border-strong">/</span>
        <span className="text-text-muted">submit</span>
      </nav>

      <header className="mb-5">
        <span className="eyebrow">compose // intel</span>
        <h1 className="mt-2 font-sans text-2xl font-black tracking-tight text-text">Submit news</h1>
        <p className="mt-1.5 font-sans text-sm text-text-muted">
          Share a breaking story, research write-up or a security incident with the community.
        </p>
      </header>

      <NewsForm />
    </main>
  );
}
