import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth";
import { categoriesRouter } from "./routes/categories";
import { threadsRouter } from "./routes/threads";
import { usersRouter } from "./routes/users";
import { statsRouter } from "./routes/stats";
import path from "path";
import { meRouter } from "./routes/me";
import { newsRouter } from "./routes/news";

const app = express();
const PORT = process.env.PORT ?? 4000;
const CORS_ORIGINS = (
  process.env.CORS_ORIGIN ?? "http://localhost:3000,https://w2s.localhost"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.set("trust proxy", 1);
app.use(
  cors({
    origin: CORS_ORIGINS.includes("*") ? true : CORS_ORIGINS,
  }),
);
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/threads", threadsRouter);
app.use("/api/users", usersRouter);
app.use("/api/stats", statsRouter);
app.use("/api/news", newsRouter);
app.use("/uploads", express.static(path.resolve("uploads")));
app.use("/api/me", meRouter);

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));