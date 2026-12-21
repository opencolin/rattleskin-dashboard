FROM oven/bun:1-alpine AS base
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN DATABASE_URL="postgres://build:build@localhost:5432/build" \
    BETTER_AUTH_SECRET="build-time-placeholder-secret-32chars" \
    BETTER_AUTH_URL="https://events.rattle.skin" \
    NEXT_PUBLIC_APP_URL="https://events.rattle.skin" \
    bun run build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["sh", "-c", "bunx drizzle-kit push --force && bun run scripts/seed-events.ts && bun run start -- -H 0.0.0.0 -p ${PORT:-3000}"]
