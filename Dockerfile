FROM node:22.12-alpine AS build

WORKDIR /app
COPY apps/javascript/package.json apps/javascript/package-lock.json ./
RUN npm ci

COPY apps/javascript/tsconfig.json apps/javascript/tsconfig.build.json ./
COPY apps/javascript/src ./src
RUN npm run build

FROM node:22.12-alpine AS runtime

ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app

COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./package.json

USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=2s --retries=5 \
  CMD wget --quiet --spider http://127.0.0.1:3000/health || exit 1

CMD ["node", "dist/server.js"]
