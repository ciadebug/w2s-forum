import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const authRouter = Router();

const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(8),
});

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  const { username, email, password } = parsed.data;
  const exists = await prisma.user.findFirst({ where: { OR: [{ username }, { email }] } });
  if (exists) return res.status(409).json({ error: "User already exists" });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { username, email, passwordHash },
  });

  const memberRole = await prisma.role.findUnique({ where: { slug: "member" } });
  if (memberRole) {
    await prisma.userRole.create({ data: { userId: user.id, roleId: memberRole.id } });
  }
  res.status(201).json({ id: user.id, username: user.username });
});

authRouter.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findFirst({
    where: { OR: [{ username }, { email: username }] },
  });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const now = new Date();
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: now, lastActivity: now },
  });

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET!, { expiresIn: "7d" });
  res.json({ token });
});

authRouter.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: {
      id: true,
      username: true,
      email: true,
      reputation: true,
      avatarUrl: true,
      roles: {
        select: {
          role: { select: { slug: true, isAdmin: true, isModerator: true } },
        },
      },
    },
  });
  if (!user) return res.status(404).json({ error: "Not found" });

  const { roles, ...rest } = user;
  res.json({
    ...rest,
    roles: roles.map((entry) => entry.role),
    isAdmin: roles.some(
      (entry) => entry.role.isAdmin || entry.role.slug === "admin",
    ),
    isModerator: roles.some(
      (entry) => entry.role.isModerator || entry.role.slug === "moderator",
    ),
  });
});