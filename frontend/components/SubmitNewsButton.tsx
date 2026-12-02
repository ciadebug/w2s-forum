"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe, type Me } from "@/lib/api";

export function SubmitNewsButton() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetchMe().then(setMe);
    const refresh = () => fetchMe().then(setMe);
    window.addEventListener("me:updated", refresh);
    return () => window.removeEventListener("me:updated", refresh);
  }, []);

  if (!me) return null;

  return (
    <Link href="/news/new" className="btn btn-primary h-8 px-3 text-[11px]">
      <span className="text-[13px] leading-none">+</span> Submit news
    </Link>
  );
}
