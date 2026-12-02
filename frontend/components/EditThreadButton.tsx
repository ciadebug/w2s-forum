"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe, type Me } from "@/lib/api";

export function EditThreadButton({
  threadId,
  authorId,
}: {
  threadId: string;
  authorId: string | null;
}) {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetchMe().then(setMe);
  }, []);

  if (!me) return null;

  const canEdit =
    (authorId !== null && me.id === authorId) || !!me.isAdmin || !!me.isModerator;
  if (!canEdit) return null;

  return (
    <Link href={`/threads/${threadId}/edit`} className="btn h-8 px-3 text-[11px]">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M8 1.5l2.5 2.5L4 10.5 1.5 11 2 8.5 8 1.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
      Edit thread
    </Link>
  );
}
