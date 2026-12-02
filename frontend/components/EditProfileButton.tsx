"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe } from "@/lib/api";

export function EditProfileButton({ username }: { username: string }) {
  const [isMe, setIsMe] = useState(false);

  useEffect(() => {
    fetchMe().then((me) => setIsMe(me?.username === username));
  }, [username]);

  if (!isMe) return null;
  return (
    <Link href="/settings" className="btn h-9">
      Edit profile
    </Link>
  );
}
