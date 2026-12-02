# Деплой W2S Forum (практическое занятие №18)

Локальный «продакшен» форума на Docker Compose: nginx — единственный сервис,
доступный снаружи, HTTPS через сертификат mkcert, домен `https://w2s.localhost`.

## Архитектура

```text
Браузер (https://w2s.localhost)
        │
        ▼
┌───────────────────────────────┐
│ nginx :80 / :443              │  единственный опубликованный сервис
│  /          → frontend:3000   │
│  /api/      → backend:4000    │
│  /uploads/  → backend:4000    │
└───────────────┬───────────────┘
                │ внутренняя Docker-сеть
        ┌───────┴────────┐
        ▼                ▼
┌───────────────┐  ┌───────────────┐
│ frontend      │  │ backend       │
│ Next.js :3000 │  │ Express :4000 │
└───────────────┘  └───────┬───────┘
                           │
                           ▼
                 ┌───────────────────┐
                 │ Supabase Postgres │  внешняя БД, не в Docker
                 └───────────────────┘

news-worker ── RSS The Hacker News ──► Supabase
```

## Сервисы

| Сервис | Технология | Порт | Наружу | Команда |
|---|---|---|---|---|
| `nginx` | nginx 1.30 | 80, 443 | да, только `127.0.0.1` | образ `nginx:1.30-alpine` |
| `frontend` | Next.js 16 | 3000 | нет | `node server.js` |
| `backend` | Express 5 | 4000 | нет | `node dist/index.js` |
| `news-worker` | Node.js | — | нет | `node dist/news/worker.js` |
| База данных | Supabase PostgreSQL | 5432 | нет | внешний сервис |

Наружу опубликованы только порты nginx, и только на loopback:

```yaml
ports:
  - "127.0.0.1:80:80"
  - "127.0.0.1:443:443"
```

## Переменные окружения

Значения хранятся в `Backend/.env` (файл не коммитится). Имена переменных:

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | строка подключения к Supabase PostgreSQL |
| `JWT_SECRET` | секрет подписи JWT |
| `PORT` | порт backend, по умолчанию `4000` |
| `CORS_ORIGIN` | разрешённый origin, `https://w2s.localhost` |
| `NEWS_FEED_URL` | основной RSS-фид |
| `NEWS_FEED_FALLBACK_URL` | резервный фид (Blogger JSON) |
| `NEWS_SOURCE_NAME` | имя источника, `TheHackerNews` |
| `NEWS_TAG` | тег по умолчанию, `Security` |
| `NEWS_FETCH_INTERVAL_MIN` | интервал импорта, минут |
| `NEWS_AUTO_PUBLISH` | публиковать сразу, `true` |
| `NEXT_PUBLIC_API_URL` | публичный адрес API; в Docker пустой |
| `API_INTERNAL_URL` | внутренний адрес API для Next SSR |

Пример без секретов: `Backend/.env.example`, `frontend/.env.example`.

## Сертификат mkcert

```bash
sudo pacman -S --needed mkcert
mkcert -install

cd deploy/certs
mkcert \
  -cert-file w2s.localhost.pem \
  -key-file w2s.localhost-key.pem \
  w2s.localhost localhost 127.0.0.1 ::1
```

Каталог `deploy/certs/` исключён из git. Для `curl` можно передать CA явно:

```bash
curl --cacert "$HOME/.local/share/mkcert/rootCA.pem" https://w2s.localhost
```

`*.localhost` по RFC 6761 браузеры разрешают в `127.0.0.1` автоматически.
Если `curl` не видит имя, добавьте в `/etc/hosts`:

```text
127.0.0.1 w2s.localhost
```

Если `mkcert -install` запускался через `sudo`, он создал отдельный CA для
root, а сертификат подписан пользовательским CA. Чтобы системный curl и
браузер доверяли сертификату, добавьте пользовательский CA:

```bash
sudo trust anchor --store "$HOME/.local/share/mkcert/rootCA.pem"
sudo update-ca-trust
```

Firefox не всегда использует системное хранилище. Если он ругается на
сертификат: Settings → Privacy & Security → Certificates → View Certificates →
Authorities → Import → выбрать `$HOME/.local/share/mkcert/rootCA.pem`.

## Запуск

```bash
cd deploy

# собрать образы
docker compose build

# поднять сервисы
docker compose up -d

# состояние
docker compose ps

# логи
docker compose logs -f backend frontend nginx news-worker
```

Открыть: <https://w2s.localhost>

Остановить:

```bash
docker compose down
```

Остановить и удалить образы:

```bash
docker compose down --rmi local
```

## Миграции Prisma

Первый запуск на чистой базе:

```bash
docker compose run --rm backend npx prisma migrate deploy
```

Проверить статус:

```bash
docker compose run --rm backend npx prisma migrate status
```

## Импорт новостей

Первый запуск — только проверка, без записи в БД:

```bash
docker compose run --rm news-worker node dist/news/worker.js --once --dry-run
```

Боевой одиночный импорт:

```bash
docker compose run --rm news-worker node dist/news/worker.js --once
```

Постоянный воркер (импорт при старте и далее каждые 15 минут):

```bash
docker compose up -d news-worker
docker compose logs -f news-worker
```

Дедупликация выполняется по уникальной паре `source + externalId`.
Повторный импорт не создаёт дублей.

## Проверка

Быстрая проверка всего стека:

```bash
cd deploy
./verify.sh
```

Скрипт печатает `docker compose ps`, редирект HTTP → HTTPS, статус HTTPS,
`/api/health`, первую новость, отдачу `/uploads/` и последние логи воркера.

Вручную:

```bash
# HTTPS и редирект с HTTP
curl -I http://w2s.localhost
curl --cacert "$HOME/.local/share/mkcert/rootCA.pem" -I https://w2s.localhost

# API
curl --cacert "$HOME/.local/share/mkcert/rootCA.pem" https://w2s.localhost/api/health
curl --cacert "$HOME/.local/share/mkcert/rootCA.pem" https://w2s.localhost/api/news?limit=3

# контейнеры и порты
docker compose ps
docker ps --format 'table {{.Names}}\t{{.Ports}}\t{{.Status}}'
```

## Результаты проверки

Проверено 2 декабря 2026 года на локальном Arch Linux:

| Проверка | Результат |
|---|---|
| `docker compose ps` | 4 сервиса запущены, `backend` — `healthy` |
| `http://w2s.localhost` | `301` → `https://w2s.localhost/` |
| `https://w2s.localhost` | `200`, TLS-сертификат mkcert |
| `GET /api/health` | `{"ok":true}` |
| `GET /api/news?limit=1` | `200`, новости из The Hacker News |
| `GET /uploads/<file>` | `200`, `image/jpeg` |
| `news-worker` | импорт выполнен, повторный запуск не создаёт дублей |

FeedBurner из сети провайдера был недоступен (`fetch failed`), воркер
автоматически переключился на официальный Blogger JSON fallback и успешно
импортировал новости.

## Скриншоты для отчёта

Положить в `deploy/screenshots/`:

1. `01-compose-ps.png` — `docker compose ps`, все сервисы `running/healthy`.
2. `02-https-lock.png` — `https://w2s.localhost` с замком в адресной строке.
3. `03-network-api.png` — DevTools → Network → запрос `/api/...`, заголовки
   `Host`, `X-Forwarded-For`, `X-Forwarded-Proto`.
4. `04-containers-ports.png` — `docker ps` с портами `127.0.0.1:80`, `127.0.0.1:443`.
5. `05-errors.png` — ошибка и её исправление (например, отсутствующий сертификат
   или неверный `API_INTERNAL_URL`).
6. `06-real-server-plan.png` — что нужно для реального сервера (см. ниже).
7. `07-actions.png` — успешный GitHub Actions workflow (для практики №15).

## Ошибки и решения

| Симптом | Причина | Решение |
|---|---|---|
| `permission denied ... /var/run/docker.sock` | пользователь не в группе `docker` | `sudo usermod -aG docker $USER`, перелогиниться или `newgrp docker` |
| nginx падает с `cannot load certificate` | нет файлов в `deploy/certs/` | выпустить сертификат mkcert |
| Браузер показывает `NET::ERR_CERT_AUTHORITY_INVALID` | CA mkcert не установлен в доверенные | `mkcert -install` |
| `502 Bad Gateway` на `/api/` | backend не поднялся или unhealthy | `docker compose logs backend` |
| `502 Bad Gateway` на `/` | frontend не поднялся | `docker compose logs frontend` |
| `502` после пересборки сервиса | nginx закешировал старый IP контейнера | `docker compose restart nginx` |
| Картинки не открываются | не проксируется `/uploads/` | проверить `location /uploads/` |
| `413 Request Entity Too Large` | лимит nginx меньше 5 МБ | `client_max_body_size 6m` |
| Новости не появляются | FeedBurner недоступен | воркер автоматически берёт Blogger JSON fallback |
| Повторный импорт создаёт дубли | нет уникального индекса | миграция `add_news_source_fields` |

## Что нужно для реального сервера

1. VPS с публичным IPv4/IPv6 и открытыми портами 80/443.
2. Домен (например, `forum.example.com`) и A/AAAA-записи в DNS.
3. Let's Encrypt вместо mkcert:
   ```bash
   sudo certbot --nginx -d forum.example.com
   ```
   или контейнер `certbot` с webroot.
4. Обновить `server_name` и пути к сертификатам в `nginx/nginx.conf`.
5. Секреты (`DATABASE_URL`, `JWT_SECRET`) хранить в GitHub Secrets или
   в защищённом `.env` на сервере, не в репозитории.
6. CI/CD: GitHub Actions собирает образы и публикует их в GHCR, на сервере —
   `docker compose pull && docker compose up -d`.
7. Резервные копии Supabase и мониторинг контейнеров.
