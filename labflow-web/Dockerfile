# syntax=docker/dockerfile:1.7
ARG NODE_VERSION=22.22.3

FROM node:${NODE_VERSION}-bookworm-slim AS build
WORKDIR /app

ENV CI=true \
    NODE_OPTIONS=--max-old-space-size=2048 \
    NPM_CONFIG_REGISTRY=https://registry.npmjs.org/ \
    NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_PROGRESS=false \
    NPM_CONFIG_UPDATE_NOTIFIER=false

COPY package.json package-lock.json .npmrc ./
RUN --mount=type=cache,id=labflow-web-npm-v4,target=/root/.npm,sharing=locked \
    node --version \
    && npm --version \
    && test "$(npm config get registry)" = "https://registry.npmjs.org/" \
    && npm ci --no-audit --no-fund --progress=false

COPY angular.json tsconfig.json tsconfig.app.json tsconfig.spec.json ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM nginx:1.29-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/labflow-web/browser /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=10 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
