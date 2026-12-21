FROM node:24-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci \
    --prefer-offline \
    --no-audit \
    --no-fund \
    --fetch-retries=5 \
    --fetch-retry-mintimeout=10000 \
    --fetch-retry-maxtimeout=60000 \
    --maxsockets=5

COPY . .

ARG VITE_API_BASE_URL=/api/v1/
ARG VITE_API_TIMEOUT=30000
ARG VITE_AUTH_PASSWORD_LOGIN_ENABLED=false
ARG VITE_TELEGRAM_MINI_APP_URL=""

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_API_TIMEOUT=$VITE_API_TIMEOUT
ENV VITE_DEMO_MODE=false
ENV VITE_AUTH_PASSWORD_LOGIN_ENABLED=$VITE_AUTH_PASSWORD_LOGIN_ENABLED
ENV VITE_TELEGRAM_MINI_APP_URL=$VITE_TELEGRAM_MINI_APP_URL

RUN npm run build


FROM nginx:alpine AS production

RUN apk add --no-cache ca-certificates openssl \
    && update-ca-certificates

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
