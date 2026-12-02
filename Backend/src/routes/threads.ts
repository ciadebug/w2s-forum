import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { removeUploadedFile, upload } from "../lib/upload";

export const threadsRouter = Router();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const createThreadSchema = z.object({
  title: z.string().trim().min(3).max(255),
  categoryId: z.string().uuid(),
  content: z.string().trim().max(20_000).optional(),
});

const createPostSchema = z.object({
  content: z.string().trim().min(1).max(20_000),
});

const updateThreadSchema = z
  .object({
    title: z.string().trim().min(3).max(255).optional(),
    content: z.string().trim().min(1).max(20_000).optional(),
  })
  .refine((data) => data.title !== undefined || data.content !== undefined, {
    message: "Nothing to update",
  });

type EditableThread = {
  id: string;
  authorId: string | null;
  categoryId: string | null;
  imageUrl: string | null;
  postsCount: number;
};

/** Автор темы, администратор или модератор. */
async function resolveThreadAccess(
  threadId: string,
  userId: string,
): Promise<{ thread: EditableThread | null; allowed: boolean }> {
  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    select: {
      id: true,
      authorId: true,
      categoryId: true,
      imageUrl: true,
      postsCount: true,
    },
  });
  if (!thread) return { thread: null, allowed: false };
  if (thread.authorId === userId) return { thread, allowed: true };

  const roles = await prisma.userRole.findMany({
    where: { userId },
    include: {
      role: { select: { slug: true, isAdmin: true, isModerator: true } },
    },
  });
  const isStaff = roles.some(
    ({ role }) =>
      role.isAdmin ||
      role.isModerator ||
      role.slug === "admin" ||
      role.slug === "moderator",
  );
  return { thread, allowed: isStaff };
}

// Список тем (опционально по категории: id или slug)
threadsRouter.get("/", async (req, res) => {
  const categoryParam = req.query.category as string | undefined;
  const takeRaw = Number(req.query.limit ?? 50);
  const take = Number.isFinite(takeRaw)
    ? Math.min(Math.max(Math.trunc(takeRaw), 1), 100)
    : 50;

  let categoryId: string | undefined;
  if (categoryParam) {
    const category = await prisma.category.findFirst({
      where: UUID_RE.test(categoryParam)
        ? { id: categoryParam }
        : { slug: categoryParam },
      select: { id: true },
    });
    if (!category) return res.json([]);
    categoryId = category.id;
  }

  const threads = await prisma.thread.findMany({
    where: {
      isHidden: false,
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    take,
    include: {
      author: { select: { id: true, username: true, avatarUrl: true } },
      category: { select: { id: true, name: true, slug: true } },
      _count: { select: { posts: true } },
    },
  });
  res.json(threads);
});

// Создать тему (нужен токен)
threadsRouter.post("/", requireAuth, async (req: AuthRequest, res) => {
  const parsed = createThreadSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  const { title, categoryId } = parsed.data;
  const content = parsed.data.content?.trim() || "";
  const hasContent = content.length > 0;

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) return res.status(404).json({ error: "Category not found" });

  const authorId = req.userId!;
  const now = new Date();

  const thread = await prisma.$transaction(async (tx) => {
    const created = await tx.thread.create({
      data: {
        title,
        categoryId,
        authorId,
        postsCount: hasContent ? 1 : 0,
        lastPostAt: hasContent ? now : null,
        lastPostBy: hasContent ? authorId : null,
      },
    });

    if (hasContent) {
      await tx.post.create({
        data: { threadId: created.id, authorId, content },
      });
    }

    await tx.user.update({
      where: { id: authorId },
      data: {
        threadsCount: { increment: 1 },
        ...(hasContent ? { postsCount: { increment: 1 } } : {}),
      },
    });

    await tx.category.update({
      where: { id: categoryId },
      data: {
        threadsCount: { increment: 1 },
        ...(hasContent
          ? { postsCount: { increment: 1 }, lastPostAt: now }
          : {}),
      },
    });

    return created;
  });

  res.status(201).json(thread);
});

// Одна тема + все посты
threadsRouter.get("/:id", async (req, res) => {
  const threadId = req.params.id as string;
  if (!UUID_RE.test(threadId)) {
    return res.status(404).json({ error: "Not found" });
  }

  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    include: {
      author: { select: { id: true, username: true, reputation: true, avatarUrl: true } },
      category: { select: { id: true, name: true, slug: true } },
      posts: {
        where: { isDeleted: false },
        orderBy: { createdAt: "asc" },
        include: {
          author: {
            select: { id: true, username: true, reputation: true, avatarUrl: true },
          },
        },
      },
    },
  });
  if (!thread) return res.status(404).json({ error: "Not found" });
  res.json(thread);
});

// Редактировать тему: заголовок и/или первый пост (автор, админ, модератор)
threadsRouter.patch("/:id", requireAuth, async (req: AuthRequest, res) => {
  const threadId = req.params.id as string;
  if (!UUID_RE.test(threadId)) {
    return res.status(404).json({ error: "Not found" });
  }

  const parsed = updateThreadSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  const userId = req.userId!;
  const { thread, allowed } = await resolveThreadAccess(threadId, userId);
  if (!thread) return res.status(404).json({ error: "Not found" });
  if (!allowed) return res.status(403).json({ error: "Forbidden" });

  const now = new Date();

  await prisma.$transaction(async (tx) => {
    if (parsed.data.title !== undefined) {
      await tx.thread.update({
        where: { id: threadId },
        data: { title: parsed.data.title },
      });
    }

    if (parsed.data.content !== undefined) {
      const firstPost = await tx.post.findFirst({
        where: { threadId },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });

      if (firstPost) {
        await tx.post.update({
          where: { id: firstPost.id },
          data: {
            content: parsed.data.content,
            isEdited: true,
            editedAt: now,
          },
        });
      } else {
        await tx.post.create({
          data: { threadId, authorId: userId, content: parsed.data.content },
        });
        await tx.thread.update({
          where: { id: threadId },
          data: {
            postsCount: { increment: 1 },
            lastPostAt: now,
            lastPostBy: userId,
          },
        });
        await tx.user.update({
          where: { id: userId },
          data: { postsCount: { increment: 1 } },
        });
        if (thread.categoryId) {
          await tx.category.update({
            where: { id: thread.categoryId },
            data: { postsCount: { increment: 1 }, lastPostAt: now },
          });
        }
      }
    }
  });

  const updated = await prisma.thread.findUnique({ where: { id: threadId } });
  res.json(updated);
});

// Загрузить обложку темы (автор, админ, модератор)
threadsRouter.post(
  "/:id/image",
  requireAuth,
  upload.single("file"),
  async (req: AuthRequest, res) => {
    const threadId = req.params.id as string;
    if (!UUID_RE.test(threadId)) {
      removeUploadedFile(req.file ? `/uploads/${req.file.filename}` : null);
      return res.status(404).json({ error: "Not found" });
    }
    if (!req.file) return res.status(400).json({ error: "No file" });

    const uploadedUrl = `/uploads/${req.file.filename}`;
    const { thread, allowed } = await resolveThreadAccess(threadId, req.userId!);
    if (!thread) {
      removeUploadedFile(uploadedUrl);
      return res.status(404).json({ error: "Not found" });
    }
    if (!allowed) {
      removeUploadedFile(uploadedUrl);
      return res.status(403).json({ error: "Forbidden" });
    }

    await prisma.thread.update({
      where: { id: threadId },
      data: { imageUrl: uploadedUrl },
    });
    removeUploadedFile(thread.imageUrl);
    res.json({ imageUrl: uploadedUrl });
  },
);

// Убрать обложку темы
threadsRouter.delete("/:id/image", requireAuth, async (req: AuthRequest, res) => {
  const threadId = req.params.id as string;
  if (!UUID_RE.test(threadId)) {
    return res.status(404).json({ error: "Not found" });
  }

  const { thread, allowed } = await resolveThreadAccess(threadId, req.userId!);
  if (!thread) return res.status(404).json({ error: "Not found" });
  if (!allowed) return res.status(403).json({ error: "Forbidden" });

  await prisma.thread.update({
    where: { id: threadId },
    data: { imageUrl: null },
  });
  removeUploadedFile(thread.imageUrl);
  res.json({ ok: true });
});

// Удалить тему (автор, админ, модератор)
threadsRouter.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  const threadId = req.params.id as string;
  if (!UUID_RE.test(threadId)) {
    return res.status(404).json({ error: "Not found" });
  }

  const { thread, allowed } = await resolveThreadAccess(threadId, req.userId!);
  if (!thread) return res.status(404).json({ error: "Not found" });
  if (!allowed) return res.status(403).json({ error: "Forbidden" });

  await prisma.$transaction(async (tx) => {
    await tx.thread.delete({ where: { id: threadId } });

    if (thread.authorId) {
      await tx.user.update({
        where: { id: thread.authorId },
        data: {
          threadsCount: { decrement: 1 },
          ...(thread.postsCount > 0
            ? { postsCount: { decrement: thread.postsCount } }
            : {}),
        },
      });
    }

    if (thread.categoryId) {
      await tx.category.update({
        where: { id: thread.categoryId },
        data: {
          threadsCount: { decrement: 1 },
          ...(thread.postsCount > 0
            ? { postsCount: { decrement: thread.postsCount } }
            : {}),
        },
      });
    }
  });

  removeUploadedFile(thread.imageUrl);
  res.json({ ok: true });
});

// Ответ в теме (нужен токен)
threadsRouter.post("/:id/posts", requireAuth, async (req: AuthRequest, res) => {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  const threadId = req.params.id as string;
  if (!UUID_RE.test(threadId)) {
    return res.status(404).json({ error: "Not found" });
  }

  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    select: { id: true, isLocked: true, isHidden: true, categoryId: true },
  });
  if (!thread || thread.isHidden) {
    return res.status(404).json({ error: "Not found" });
  }
  if (thread.isLocked) {
    return res.status(403).json({ error: "Thread is locked" });
  }

  const authorId = req.userId!;
  const now = new Date();

  const post = await prisma.$transaction(async (tx) => {
    const created = await tx.post.create({
      data: { threadId, authorId, content: parsed.data.content },
      include: {
        author: {
          select: { id: true, username: true, reputation: true, avatarUrl: true },
        },
      },
    });

    await tx.thread.update({
      where: { id: threadId },
      data: {
        postsCount: { increment: 1 },
        lastPostAt: now,
        lastPostBy: authorId,
      },
    });

    await tx.user.update({
      where: { id: authorId },
      data: { postsCount: { increment: 1 } },
    });

    if (thread.categoryId) {
      await tx.category.update({
        where: { id: thread.categoryId },
        data: { postsCount: { increment: 1 }, lastPostAt: now },
      });
    }

    return created;
  });

  res.status(201).json(post);
});
