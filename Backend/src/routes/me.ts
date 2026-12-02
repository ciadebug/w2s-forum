import { Router } from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const meRouter = Router();

// --- Загрузка файлов ---
const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
    const ok = [".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(
        path.extname(file.originalname).toLowerCase(),
    );
    cb(null, ok); // null = без ошибки, ok = принять или отклонить
    },
});

// --- Полный профиль текущего юзера ---
meRouter.get("/", requireAuth, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) return res.status(404).json({ error: "Not found" });
  const { passwordHash, twoFactorSecret, ...safe } = user;
  res.json(safe);
});

// --- Appearance: ник, почта, tagline, bio ---
meRouter.put("/", requireAuth, async (req: AuthRequest, res) => {
  const { username, email, tagline, bio } = req.body;
  const current = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!current) return res.status(404).json({ error: "Not found" });

  const data: Record<string, unknown> = {};
  if (username && username !== current.username) {
    const taken = await prisma.user.findUnique({ where: { username } });
    if (taken) return res.status(409).json({ error: "Username is taken" });
    data.username = username;
  }
  if (email && email !== current.email) {
    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken) return res.status(409).json({ error: "Email is taken" });
    data.email = email;
  }
  if (tagline !== undefined) data.tagline = tagline || null;
  if (bio !== undefined) data.bio = bio || null;

  const user = await prisma.user.update({ where: { id: req.userId }, data });
  const { passwordHash, twoFactorSecret, ...safe } = user;
  res.json(safe);
});

// --- Appearance: смена пароля ---
meRouter.put("/password", requireAuth, async (req: AuthRequest, res) => {
  const { current, next } = req.body;
  if (!current || !next || next.length < 8) {
    return res.status(400).json({ error: "New password must be at least 8 characters" });
  }
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return res.status(400).json({ error: "Current password is wrong" });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 12) },
  });
  res.json({ ok: true });
});

// --- Security: приватность ---
meRouter.put("/settings", requireAuth, async (req: AuthRequest, res) => {
  const { isProfilePublic, isEmailPublic, allowMessagesFrom } = req.body;
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { isProfilePublic, isEmailPublic, allowMessagesFrom },
  });
  const { passwordHash, twoFactorSecret, ...safe } = user;
  res.json(safe);
});

// --- Appearance: аватар и баннер ---
meRouter.post("/avatar", requireAuth, upload.single("file"), async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  const avatarUrl = `/uploads/${req.file.filename}`;
  await prisma.user.update({ where: { id: req.userId }, data: { avatarUrl } });
  res.json({ avatarUrl });
});

meRouter.post("/banner", requireAuth, upload.single("file"), async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  const bannerUrl = `/uploads/${req.file.filename}`;
  await prisma.user.update({ where: { id: req.userId }, data: { bannerUrl } });
  res.json({ bannerUrl });
});