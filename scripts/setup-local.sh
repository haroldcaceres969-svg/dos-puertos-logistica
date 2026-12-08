#!/usr/bin/env bash
# Creates a local .env (with a random NEXTAUTH_SECRET) and a seeded SQLite DB if they don't exist yet.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env ] || cp .env.example .env

if ! grep -Eq '^NEXTAUTH_SECRET="?[^"[:space:]]+' .env || grep -q 'replace-with-output' .env; then
  secret="$(node -e "process.stdout.write(require('crypto').randomBytes(32).toString('base64'))")"
  sed -i "s|^NEXTAUTH_SECRET=.*|NEXTAUTH_SECRET=\"${secret}\"|" .env
fi

if [ ! -f prisma/dev.db ]; then
  pnpm exec prisma db push --skip-generate
  pnpm run db:seed
fi
