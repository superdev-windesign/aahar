# Aahar API. Build from the server/ folder (Coolify: Base Directory = /server).
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

# curl: Coolify's own health check calls the app with curl or wget.
RUN apk add --no-cache curl

# Install only production dependencies, from the lockfile, before copying code (better layer cache).
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY *.js schema.sql dishes.json ./

# Run as the image's unprivileged user, not root.
USER node

ENV PORT=3000
EXPOSE 3000

# /health also checks the database connection, so a broken DATABASE_URL shows as unhealthy.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "index.js"]
