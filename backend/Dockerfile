# Multi-stage build (same shape as JSMF): the final image ships compiled JS and
# production dependencies only — not the TypeScript toolchain.

FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig*.json nest-cli.json ./
COPY src ./src
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# The `prisma` CLI is a devDependency, but the entrypoint needs it to run
# `migrate deploy` on start — copied from the build stage rather than
# reinstalling dev dependencies for one binary.
COPY --from=build /app/node_modules/prisma ./node_modules/prisma
COPY --from=build /app/node_modules/.bin/prisma ./node_modules/.bin/prisma
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/dist ./dist
COPY prisma ./prisma
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

ENV PORT=4100
EXPOSE 4100
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "dist/main.js"]
