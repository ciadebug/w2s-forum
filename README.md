# W2S Forum

[![CI/CD](https://github.com/ciadebug/w2s-forum/actions/workflows/docker-build.yml/badge.svg)](https://github.com/ciadebug/w2s-forum/actions/workflows/docker-build.yml)

Форум о кибербезопасности: Next.js + Express + Prisma + Supabase PostgreSQL.
Новости подтягиваются из RSS The Hacker News отдельным воркером.

## Структура

```text
.
├── Backend/                  Express API, Prisma, RSS-воркер
│   ├── prisma/               схема и миграции
│   └── src/news/             feed.ts и worker.ts
├── frontend/                 Next.js App Router
├── deploy/                   Docker Compose, nginx, сертификаты, отчёт
├── .github/workflows/        CI/CD: тесты, сборка, GHCR
└── compose-файл              deploy/docker-compose.yml
```

## Локальная разработка

Backend:

```bash
cd Backend
cp .env.example .env        # заполнить DATABASE_URL и JWT_SECRET
npm ci
npx prisma migrate deploy
npm run dev                 # http://localhost:4000
```

Frontend:

```bash
cd frontend
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:4000
npm ci
npm run dev                 # http://localhost:3000
```

## Импорт новостей

```bash
cd Backend

# проверка без записи
npx tsx src/news/worker.ts --once --dry-run

# один боевой импорт
npx tsx src/news/worker.ts --once

# постоянный воркер
npx tsx src/news/worker.ts
```

Источник: `https://feeds.feedburner.com/TheHackersNews`.
Если FeedBurner недоступен, воркер автоматически использует официальный
Blogger JSON-фид `https://thehackernews.com/feeds/posts/default?alt=json`.

Дедупликация — по паре `source + externalId`. Новости публикуются сразу
(`isHidden: false`), автор — `null`, в тексте только короткий excerpt и ссылка
на оригинал.

## Docker и HTTPS

```bash
cd deploy
docker compose build
docker compose up -d
docker compose ps
```

Подробности: [deploy/README.md](deploy/README.md).

- снаружи доступен только nginx на `127.0.0.1:80` и `127.0.0.1:443`;
- `https://w2s.localhost` — локальный домен, сертификат mkcert;
- backend и frontend не публикуют порты, общение внутри Docker-сети;
- Supabase остаётся внешней базой, контейнер с PostgreSQL не используется.

## CI/CD

`.github/workflows/docker-build.yml`:

1. `backend-test` — `npm ci`, `prisma generate`, `tsc --noEmit`.
2. `frontend-test` — `npm ci`, `npm run lint`, `npm run build`.
3. `docker` — сборка образов backend и frontend, публикация в GHCR на `main`:
   - `ghcr.io/ciadebug/w2s-forum/backend:latest`
   - `ghcr.io/ciadebug/w2s-forum/frontend:latest`

На pull request образы собираются, но не публикуются.

## Переменные окружения

Секреты не коммитятся. Список имён — в `Backend/.env.example` и
`frontend/.env.example`, описание — в `deploy/README.md`.
