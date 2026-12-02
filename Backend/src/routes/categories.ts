import { Router } from "express";
import { prisma } from "../lib/prisma";

export const categoriesRouter = Router();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

categoriesRouter.get("/", async (_req, res) => {
  const cats = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    include: {
      children: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { threads: true } } },
      },
      _count: { select: { threads: true } },
    },
  });

  const countPosts = (id: string) =>
    prisma.post.count({ where: { thread: { categoryId: id } } });

  const result = await Promise.all(
    cats.map(async (c) => ({
      ...c,
      postsCount: await countPosts(c.id),
      children: await Promise.all(
        c.children.map(async (ch) => ({
          ...ch,
          postsCount: await countPosts(ch.id),
        })),
      ),
    })),
  );

  res.json(result);
});

// Один раздел (по id или slug) вместе с родителем и подразделами
categoriesRouter.get("/:idOrSlug", async (req, res) => {
  const { idOrSlug } = req.params as { idOrSlug: string };

  const category = await prisma.category.findFirst({
    where: UUID_RE.test(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
    include: {
      parent: { select: { id: true, name: true, slug: true } },
      children: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { threads: true } } },
      },
      _count: { select: { threads: true } },
    },
  });
  if (!category) return res.status(404).json({ error: "Not found" });

  const postsCount = await prisma.post.count({
    where: { thread: { categoryId: category.id } },
  });

  res.json({ ...category, postsCount });
});