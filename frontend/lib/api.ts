/**
 * Публичный адрес API для браузера. В Docker-сборке задаётся пустым,
 * чтобы запросы шли на относительные /api и /uploads через nginx.
 */
const PUBLIC_API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Внутренний адрес API для серверных компонентов Next.
 * В Docker это http://backend:4000, локально — тот же localhost:4000.
 */
const SERVER_API = process.env.API_INTERNAL_URL ?? PUBLIC_API;

const API = typeof window === "undefined" ? SERVER_API : PUBLIC_API;

/** Достаёт читабельное сообщение об ошибке из ответа API. */
export async function readError(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const data = JSON.parse(text) as { error?: unknown };
    const error = data.error;
    if (Array.isArray(error)) {
      return error
        .map((issue) =>
          typeof issue === "object" && issue !== null && "message" in issue
            ? String((issue as { message: unknown }).message)
            : String(issue),
        )
        .join(", ");
    }
    if (typeof error === "string") return error;
  } catch {
    // Ответ не JSON — вернём как есть.
  }
  return text || `Request failed (${res.status})`;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export type Me = {
  id: string;
  username: string;
  email: string;
  reputation: number;
  avatarUrl: string | null;
  isAdmin?: boolean;
  isModerator?: boolean;
};

/** Возвращает текущего юзера по токену или null, если не залогинен */
export async function fetchMe(): Promise<Me | null> {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const res = await fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      localStorage.removeItem("token"); // токен протух — чистим
      return null;
    }
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Базовый публичный URL. В браузере это либо "", либо внешний адрес API.
 * Для fetch из клиентских компонентов (включая multipart) используй его.
 */
export const API_URL = PUBLIC_API;

/** Превращает /uploads/x.png в URL, доступный браузеру. */
export function asset(p: string | null | undefined): string | null {
  if (!p) return null;
  return p.startsWith("http") ? p : `${PUBLIC_API}${p}`;
}
