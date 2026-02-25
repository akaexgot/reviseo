# Build stage
FROM node:lts-slim AS build
WORKDIR /app
COPY . .
# We use npm ci for a cleaner install if lockfile exists, otherwise npm install
RUN if [ -f package-lock.json ]; then npm ci --legacy-peer-deps; else npm install --legacy-peer-deps; fi
RUN npm run build

# Runtime stage
FROM node:lts-slim AS runtime
WORKDIR /app
# Only copy the necessary files for running the server
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

# Default environment variables
ENV HOST=0.0.0.0
ENV PORT=3000
ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "./dist/server/entry.mjs"]
