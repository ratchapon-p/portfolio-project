# syntax=docker/dockerfile:1

# build บนสถาปัตยกรรมของเครื่องที่สั่ง build (เช่น Mac ชิป Apple)
# ผลลัพธ์ใน .output เป็น JavaScript ล้วน จึงย้ายไปรันบน linux/amd64 ได้ และไม่ต้องจำลอง CPU
FROM --platform=$BUILDPLATFORM node:24-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build


FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

COPY --from=build --chown=node:node /app/.output ./.output

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", ".output/server/index.mjs"]
