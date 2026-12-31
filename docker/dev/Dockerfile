# Même version de Node que docker/prod/Dockerfile
FROM node:24.24.0-trixie-slim
# Même version de Debian qu'en production, donc même version de Stockfish
RUN apt-get update && apt-get install -y --no-install-recommends stockfish && rm -rf /var/lib/apt/lists/*
ENV STOCKFISH_PATH=/usr/games/stockfish
WORKDIR /app
RUN mkdir node_modules && chown node:node /app node_modules
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
USER node

ENTRYPOINT ["sh", "/usr/local/bin/entrypoint.sh"]
CMD ["npm", "run", "dev"]
