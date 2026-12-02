import multer from "multer";
import path from "path";
import fs from "fs";

export const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = [".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(
      path.extname(file.originalname).toLowerCase(),
    );
    cb(null, ok); // null = без ошибки, ok = принять или отклонить
  },
});

/** Удаляет локально загруженный файл по /uploads/... URL. */
export function removeUploadedFile(url: string | null | undefined): void {
  if (!url?.startsWith("/uploads/")) return;
  const file = path.join(uploadDir, path.basename(url));
  fs.promises.unlink(file).catch(() => {
    // Файла уже нет — ничего страшного.
  });
}
