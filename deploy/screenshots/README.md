# Скриншоты для отчёта

Сначала подними стек и выполни проверки:

```bash
cd deploy
docker compose up -d
./verify.sh
```

## 01-compose-ps.png

```bash
docker compose ps
```

Все четыре сервиса: `backend`, `frontend`, `news-worker`, `nginx`.
У `backend` статус `healthy`, у nginx порты `127.0.0.1:80` и `127.0.0.1:443`.

## 02-https-lock.png

Открой в браузере:

```text
https://w2s.localhost
```

Сними адресную строку с замком и страницу форума.

## 03-network-api.png

DevTools → Network → обнови страницу `/news`.
Выбери запрос `news?limit=...` или `/api/health`.
На скриншоте должны быть видны:

- URL `https://w2s.localhost/api/...`;
- заголовки `Host`, `X-Forwarded-For`, `X-Forwarded-Proto`;
- статус `200`.

## 04-containers-ports.png

```bash
docker ps --format 'table {{.Names}}\t{{.Ports}}\t{{.Status}}'
```

Видно, что наружу опубликован только nginx.

## 05-errors.png

Покажи реальную ошибку и исправление. Например:

```bash
# остановить backend и увидеть 502
docker compose stop backend
curl -k -I https://w2s.localhost/api/health
docker compose start backend
```

Или отсутствующий сертификат:

```bash
mv certs/w2s.localhost.pem certs/w2s.localhost.pem.bak
docker compose restart nginx
docker compose logs --tail=20 nginx
mv certs/w2s.localhost.pem.bak certs/w2s.localhost.pem
docker compose restart nginx
```

## 06-real-server-plan.png

Скриншот раздела «Что нужно для реального сервера» из `deploy/README.md`
или собственной таблицы: VPS, домен, DNS, Let's Encrypt, CI/CD, секреты.

## 07-actions.png

После push в GitHub:

```text
https://github.com/ciadebug/w2s-forum/actions
```

Сними успешный workflow `CI/CD` и job `Build backend image` /
`Build frontend image`. Дополнительно можно снять пакеты в GHCR:

```text
https://github.com/ciadebug?tab=packages
```
