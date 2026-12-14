# Build from the repo root:  docker build -f apps/backend/Dockerfile .
FROM node:22-alpine AS build
WORKDIR /app
ENV MEDUSA_DISABLE_TELEMETRY=true
COPY apps/backend/package.json apps/backend/package-lock.json apps/backend/.npmrc ./
RUN npm install --no-audit --no-fund
COPY apps/backend ./
RUN npx medusa build
# Production dependencies for the compiled server
RUN cp package-lock.json .medusa/server/ && cd .medusa/server && npm install --omit=dev --no-audit --no-fund

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production MEDUSA_DISABLE_TELEMETRY=true PORT=9000
RUN chown node:node /app
USER node
COPY --from=build --chown=node:node /app/.medusa/server ./
RUN mkdir -p static
EXPOSE 9000
# Migrations are idempotent; run them on every start, then serve API + admin (/app)
CMD ["sh", "-c", "npx medusa db:migrate && npx medusa start"]
