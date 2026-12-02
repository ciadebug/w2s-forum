import { Router } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest, optionalAuth, touchActivity } from "../middleware/auth";

export const statsRouter = Router();

const ONLINE_WINDOW_MINUTES = (() => {
  const minutes = Number(process.env.ONLINE_WINDOW_MINUTES ?? 15);
  return Number.isFinite(minutes) && minutes > 0 ? minutes : 15;
})();
const ONLINE_LIST_LIMIT = 24;
const RECENT_TOPICS_LIMIT = 4;

function onlineCutoff(): Date {
  return new Date(Date.now() - ONLINE_WINDOW_MINUTES * 60_000);
}

/** lastActivity — основной признак, lastLogin — запасной для старых записей. */
function onlineWhere(cutoff: Date) {
  return {
    isActive: true,
    isBanned: false,
    OR: [
      { lastActivity: { gte: cutoff } },
      { lastActivity: null, lastLogin: { gte: cutoff } },
    ],
  };
}

function isOnline(
  user: { lastActivity: Date | null; lastLogin: Date | null },
  cutoff: Date,
): boolean {
  const lastSeen = user.lastActivity ?? user.lastLogin;
  return lastSeen !== null && lastSeen >= cutoff;
}

type StaffRole = {
  name: string;
  slug: string;
  color: string | null;
  isAdmin: boolean;
  isModerator: boolean;
};

function primaryRole(roles: StaffRole[]): StaffRole | null {
  return (
    roles.find((role) => role.isAdmin || role.slug === "admin") ??
    roles.find((role) => role.isModerator || role.slug === "moderator") ??
    roles[0] ??
    null
  );
}

async function updatePeakOnline(currentOnline: number): Promise<number> {
  const now = new Date();
  await prisma.forumStats.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      peakOnline: currentOnline,
      peakOnlineAt: currentOnline > 0 ? now : null,
    },
    update: {},
  });

  if (currentOnline > 0) {
    // Условие защищает от гонки: не затираем больший пик.
    await prisma.forumStats.updateMany({
      where: { id: 1, peakOnline: { lt: currentOnline } },
      data: { peakOnline: currentOnline, peakOnlineAt: now },
    });
  }

  const stats = await prisma.forumStats.findUnique({
    where: { id: 1 },
    select: { peakOnline: true },
  });
  return stats?.peakOnline ?? currentOnline;
}

statsRouter.get("/sidebar", optionalAuth, async (req: AuthRequest, res) => {
  // Если запрос пришёл с токеном, сначала отмечаем активность —
  // чтобы текущий пользователь гарантированно попал в Online Now.
  if (req.userId) await touchActivity(req.userId);

  const cutoff = onlineCutoff();
  const [usersCount, topicsCount, messagesCount, staff, onlineCount, onlineUsers, recentTopics] =
    await Promise.all([
      prisma.user.count(),
      prisma.thread.count({ where: { isHidden: false } }),
      prisma.post.count({ where: { isDeleted: false } }),
      prisma.user.findMany({
        where: {
          isActive: true,
          isBanned: false,
          roles: {
            some: {
              role: {
                OR: [
                  { isAdmin: true },
                  { isModerator: true },
                  { slug: { in: ["admin", "moderator"] } },
                ],
              },
            },
          },
        },
        select: {
          id: true,
          username: true,
          avatarUrl: true,
          lastActivity: true,
          lastLogin: true,
          roles: {
            select: {
              role: {
                select: {
                  name: true,
                  slug: true,
                  color: true,
                  isAdmin: true,
                  isModerator: true,
                },
              },
            },
          },
        },
      }),
      prisma.user.count({ where: onlineWhere(cutoff) }),
      prisma.user.findMany({
        where: onlineWhere(cutoff),
        orderBy: [{ lastActivity: "desc" }, { lastLogin: "desc" }],
        take: ONLINE_LIST_LIMIT,
        select: { id: true, username: true, avatarUrl: true },
      }),
      prisma.thread.findMany({
        where: { isHidden: false },
        orderBy: { createdAt: "desc" },
        take: RECENT_TOPICS_LIMIT,
        select: {
          id: true,
          title: true,
          lastPostAt: true,
          createdAt: true,
          category: { select: { name: true, slug: true } },
          _count: { select: { posts: true } },
        },
      }),
    ]);

  const peakOnline = await updatePeakOnline(onlineCount);

  const administration = staff
    .map((user) => ({
      id: user.id,
      username: user.username,
      avatarUrl: user.avatarUrl,
      online: isOnline(user, cutoff),
      role: primaryRole(user.roles.map((entry) => entry.role)),
    }))
    .sort((a, b) => {
      if (a.online !== b.online) return a.online ? -1 : 1;
      const aAdmin = a.role?.slug === "admin" ? 0 : 1;
      const bAdmin = b.role?.slug === "admin" ? 0 : 1;
      if (aAdmin !== bAdmin) return aAdmin - bAdmin;
      return a.username.localeCompare(b.username);
    });

  res.json({
    administration,
    statistics: {
      users: usersCount,
      topics: topicsCount,
      messages: messagesCount,
      peakOnline,
    },
    online: {
      count: onlineCount,
      users: onlineUsers,
    },
    recentTopics: recentTopics.map((thread) => ({
      id: thread.id,
      title: thread.title,
      category: thread.category,
      lastPostAt: thread.lastPostAt ?? thread.createdAt,
      replies: thread._count.posts,
    })),
  });
});
