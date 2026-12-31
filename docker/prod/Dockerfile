FROM node:24.24.0-trixie-slim AS base
WORKDIR /app

FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN node ace build

FROM base AS web
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3333
COPY --from=build /app/build ./
RUN npm ci --omit=dev
USER node
EXPOSE 3333
CMD ["node", "bin/server.js"]

FROM web AS worker
USER root
RUN apt-get update && apt-get install -y --no-install-recommends stockfish \
  && rm -rf /var/lib/apt/lists/*
USER node
CMD ["node", "ace", "queue:work", "--queue=mail,interactive,background,default"]
