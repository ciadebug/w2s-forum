import Link from "next/link";
import { api } from "@/lib/api";
import { NewThreadForm } from "@/components/NewThreadForm";
import type { CategorySummary } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await api<CategorySummary>(
    `/api/categories/${encodeURIComponent(id)}`,
  ).catch(() => null);

  if (!category) {
    return (
      <main className="mx-auto max-w-[900px] px-5 py-16 sm:px-8">
        <div className="panel px-6 py-16 text-center">
          <h1 className="font-sans text-xl font-bold text-text">Section not found</h1>
          <Link href="/" className="btn btn-primary mt-6">← Back to forum</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[900px] px-5 py-6 sm:px-8">
      <nav className="mb-4 flex items-center gap-2 font-mono text-[11px] text-text-faint">
        <Link href="/" className="transition hover:text-accent">forum</Link>
        <span className="text-border-strong">/</span>
        <Link href={`/forum/${category.id}`} className="transition hover:text-accent">
          {category.name}
        </Link>
        <span className="text-border-strong">/</span>
        <span className="text-text-muted">new thread</span>
      </nav>

      <header className="mb-5">
        <span className="eyebrow">compose // topic</span>
        <h1 className="mt-2 font-sans text-2xl font-black tracking-tight text-text">
          New thread in {category.name}
        </h1>
        <p className="mt-1.5 font-sans text-sm text-text-muted">
          Start the discussion with a clear title and technical first post.
        </p>
      </header>

      <NewThreadForm categoryId={category.id} categoryName={category.name} />
    </main>
  );
}
