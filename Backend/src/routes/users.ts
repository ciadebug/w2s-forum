import { Router } from "express";
import { prisma } from "../lib/prisma";

export const usersRouter = Router();

usersRouter.get("/:username", async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { username: req.params.username },
    include: {
      _count: {
        select: { posts: true, threads: true, followers: true, following: true },
      },
      roles: { include: { role: { select: { name: true, slug: true, color: true } } } },
    },
  });
  if (!user) return res.status(404).json({ error: "User not found" });

  const threads = await prisma.thread.findMany({
    where: { authorId: user.id, isHidden: false },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      category: { select: { name: true, slug: true } },
      _count: { select: { posts: true } },
    },
  });

  const { passwordHash, twoFactorSecret, ...safe } = user;
  res.json({ ...safe, threads });
});