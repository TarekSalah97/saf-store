import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const redisUrl = process.env.REDIS_URL
const s3 = process.env.S3_BUCKET
  ? {
      resolve: "@medusajs/medusa/file-s3",
      id: "s3",
      options: {
        // Cloudflare R2 (S3-compatible, 10 GB free)
        file_url: process.env.S3_FILE_URL,
        access_key_id: process.env.S3_ACCESS_KEY_ID,
        secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
        region: process.env.S3_REGION || "auto",
        bucket: process.env.S3_BUCKET,
        endpoint: process.env.S3_ENDPOINT,
      },
    }
  : null

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Small servers with slow disks need more than Medusa's 5s connect timeout during startup
    databaseDriverOptions: {
      connectionTimeoutMillis: Number(process.env.DB_CONNECT_TIMEOUT_MS || 60000),
    } as Record<string, unknown>,
    redisUrl,
    // Secure (HTTPS-only) login cookies once the site runs on https; plain http before the domain exists
    cookieOptions: {
      secure: (process.env.MEDUSA_BACKEND_URL || "").startsWith("https://"),
    },
    workerMode: (process.env.MEDUSA_WORKER_MODE as "shared" | "worker" | "server") || "shared",
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    },
  },
  admin: {
    // Dashboard is served by the backend at /app
    backendUrl: process.env.MEDUSA_BACKEND_URL || "/",
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
    // Replace the dashboard's blank favicon with the SAF icon (build time only)
    // Medusa merges this with its own Vite config, so return only additions.
    vite: () => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const fs = require("node:fs") as typeof import("node:fs")
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const path = require("node:path") as typeof import("node:path")
      const icon = fs.readFileSync(path.join(process.cwd(), "src/admin/assets/icon.svg")).toString("base64")
      return {
        plugins: [
          {
            name: "saf-favicon",
            transformIndexHtml: (html: string) =>
              html
                .replace(
                  /<link rel="icon"[^>]*data-placeholder-favicon[^>]*>/,
                  `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${icon}" />`
                )
                .replace("<head>", "<head><title>SAF Dashboard</title>"),
          },
        ],
      }
    },
  },
  modules: [
    ...(redisUrl
      ? [
          { resolve: "@medusajs/medusa/event-bus-redis", options: { redisUrl } },
          {
            resolve: "@medusajs/medusa/workflow-engine-redis",
            options: { redis: { redisUrl } },
          },
        ]
      : []),
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          s3 ?? {
            resolve: "@medusajs/medusa/file-local",
            id: "local",
            options: { backend_url: `${process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"}/static` },
          },
        ],
      },
    },
  ],
})

