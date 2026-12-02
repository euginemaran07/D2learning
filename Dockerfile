FROM node:22-bookworm-slim AS builder

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run lint && npm run build

FROM node:22-bookworm-slim AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server
COPY --from=builder /app/server/db/migrations ./server/db/migrations
COPY --from=builder /app/docs/openapi.yaml ./docs/openapi.yaml

RUN mkdir -p /app/data /app/uploads

EXPOSE 3001

CMD ["node", "dist-server/index.mjs"]
