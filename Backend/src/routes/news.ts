import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const newsRouter = Router();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const createNewsSchema = z.object({
  title: z.string().trim().min(3).max(255),
  content: z.string().trim().min(10).max(50_000),
  tag: z.string().trim().max(50).optional(),
  sourceUrl: z.string().trim().max(1000).optional(),
});

const authorSelect = {
  select: { id: true, username: true, avatarUrl: true },
} as const;

// Лента новостей
newsRouter.get("/", async (req, res) => {
  const takeRaw = Number(req.query.limit ?? 20);
  const take = Number.isFinite(takeRaw)
    ? Math.min(Math.max(Math.trunc(takeRaw), 1), 100)
    : 20;

  const news = await prisma.news.findMany({
    where: { isHidden: false },
    orderBy: { createdAt: "desc" },
    take,
    include: { author: authorSelect },
  });
  res.json(news);
});

// Одна новость
newsRouter.get("/:id", async (req, res) => {
  const { id } = req.params as { id: string };
  if (!UUID_RE.test(id)) return res.status(404).json({ error: "Not found" });

  const item = await prisma.news.findFirst({
    where: { id, isHidden: false },
    include: { author: authorSelect },
  });
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

// Добавить новость (нужен токен)
newsRouter.post("/", requireAuth, async (req: AuthRequest, res) => {
  const parsed = createNewsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  const { title, content } = parsed.data;
  const tag = parsed.data.tag || null;
  const sourceUrl = parsed.data.sourceUrl || null;

  if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) {
    return res.status(400).json({ error: "Source URL must start with http:// or https://" });
  }

  const item = await prisma.news.create({
    data: { title, content, tag, sourceUrl, authorId: req.userId! },
    include: { author: authorSelect },
  });
  res.status(201).json(item);
});

// Удалить новость: автор или администратор
newsRouter.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  const { id } = req.params as { id: string };
  if (!UUID_RE.test(id)) return res.status(404).json({ error: "Not found" });

  const item = await prisma.news.findUnique({ where: { id } });
  if (!item) return res.status(404).json({ error: "Not found" });

  if (item.authorId !== req.userId) {
    const roles = await prisma.userRole.findMany({
      where: { userId: req.userId! },
      include: { role: { select: { isAdmin: true, slug: true } } },
    });
    const isAdmin = roles.some(
      (entry) => entry.role.isAdmin || entry.role.slug === "admin",
    );
    if (!isAdmin) return res.status(403).json({ error: "Forbidden" });
  }

  await prisma.news.delete({ where: { id } });
  res.json({ ok: true });
});
