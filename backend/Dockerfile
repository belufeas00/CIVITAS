FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY backend/package.json backend/
RUN npm ci --workspace backend --workspace packages/shared --include-workspace-root

COPY packages/shared packages/shared
COPY backend backend
RUN npm run build --workspace packages/shared \
 && npx --workspace backend prisma generate \
 && npm run build --workspace backend

ENV NODE_ENV=production
EXPOSE 3000
WORKDIR /app/backend
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s CMD wget -qO- http://localhost:${PORT:-3000}/api/v1/health || exit 1
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
