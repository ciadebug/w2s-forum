import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

export interface AuthRequest extends Request {
  userId?: string;
}

const ACTIVITY_THROTTLE_MS = 60_000;

/** Обновляет lastActivity не чаще раза в минуту, не блокируя запрос. */
export function touchActivity(userId: string): Promise<void> {
  const stale = new Date(Date.now() - ACTIVITY_THROTTLE_MS);
  return prisma.user
    .updateMany({
      where: {
        id: userId,
        OR: [{ lastActivity: null }, { lastActivity: { lt: stale } }],
      },
      data: { lastActivity: new Date() },
    })
    .then(() => undefined)
    .catch(() => {
      // Активность не критична для основного запроса.
    });
}

function readUserId(header: string | undefined): string | null {
  if (!header?.startsWith("Bearer ")) return null;
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET!) as { sub: string };
    return payload.sub;
  } catch {
    return null;
  }
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.headers.authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token" });
  }
  const userId = readUserId(req.headers.authorization);
  if (!userId) {
    return res.status(401).json({ error: "Invalid token" });
  }
  req.userId = userId;
  void touchActivity(userId);
  next();
}

/** Для публичных роутов: если токен передан, определяем пользователя без 401. */
export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const userId = readUserId(req.headers.authorization);
  if (userId) req.userId = userId;
  next();
}
