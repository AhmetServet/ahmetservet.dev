FROM node:24-alpine AS build

WORKDIR /app
# poppler-utils renders the résumé PDF into page images for phones.
RUN apk add --no-cache poppler-utils
RUN corepack enable && corepack prepare pnpm@11.19.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# BuildKit cache mount: repeat deploys reuse downloaded packages.
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store

COPY . .
ENV PUBLIC_BACKGROUND_EFFECT=${PUBLIC_BACKGROUND_EFFECT}
RUN pnpm run build && node scripts/precompress.mjs dist

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1/"]
