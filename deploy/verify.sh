#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
CA="${MKCERT_CA:-$HOME/.local/share/mkcert/rootCA.pem}"

echo "== docker compose ps =="
docker compose ps

echo
echo "== HTTP -> HTTPS =="
curl -sS -o /dev/null -w 'status=%{http_code} location=%{redirect_url}\n' \
  http://w2s.localhost/

echo
echo "== HTTPS =="
curl -sS --cacert "$CA" -o /dev/null -w 'status=%{http_code}\n' \
  https://w2s.localhost/

echo
echo "== API health =="
curl -sS --cacert "$CA" https://w2s.localhost/api/health
echo

echo "== API news =="
curl -sS --cacert "$CA" 'https://w2s.localhost/api/news?limit=1' \
  | head -c 400
echo

echo
echo "== uploads =="
file="$(find ../Backend/uploads -maxdepth 1 -type f ! -name '.gitkeep' | head -n 1 || true)"
if [ -n "$file" ]; then
  name="$(basename "$file")"
  curl -sS --cacert "$CA" -o /dev/null \
    -w "status=%{http_code} type=%{content_type}\n" \
    "https://w2s.localhost/uploads/$name"
else
  echo "no uploaded files"
fi

echo
echo "== news worker =="
docker compose logs --tail=10 news-worker
