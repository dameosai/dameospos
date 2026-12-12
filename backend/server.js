const dev = process.argv.includes("--dev");
process.env.NODE_ENV = dev ? "development" : "production";
const next = require("next");
const { Pool } = require("pg");
const { randomBytes } = require("node:crypto");
const { createServer } = require("node:http");
const { api } = require("./api");
async function main() {
  const port = Number(process.env.PORT || 3000);
  const hostname = dev ? "127.0.0.1" : "0.0.0.0";
  const server = createServer();
  const app = next({ dev, hostname, port, httpServer: server });
  await app.prepare();
  const { POSTGRES_URL, APP_ORIGIN, APP_JWT_SECRET, PG_CA } = process.env;
  const url = new URL(POSTGRES_URL);
  url.search = "";
  const pool = new Pool({
    connectionString: url.href,
    ssl: {
      rejectUnauthorized: true,
      // https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt
      ca: PG_CA
        ? PG_CA.replaceAll("\\n", "\n")
        : require("node:fs").readFileSync(
            require("node:path").join(__dirname, "supabase-ca.crt"),
          ),
    },
    max: 6,
    connectionTimeoutMillis: 8000,
  });
  const origin = dev ? "http://localhost:" + port : APP_ORIGIN;
  const key = APP_JWT_SECRET || (dev ? randomBytes(48).toString("hex") : "");
  if (!key || key.length < 32 || (!dev && !origin?.startsWith("https://")))
    throw Error("Configure APP_ORIGIN and APP_JWT_SECRET");
  const handler = api(pool, key, origin, dev);
  const render = app.getRequestHandler();
  server.on("request", (req, res) =>
    req.url.startsWith("/api/") ? handler(req, res) : render(req, res),
  );
  server.listen(port, hostname, () => console.log("DameosPOS " + origin));
  async function shutdown() {
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
    setTimeout(() => process.exit(0), 3000).unref();
    server.close();
    server.closeAllConnections();
    await Promise.all([pool.end(), app.close()]);
    process.exit(0);
  }
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, shutdown);
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
    process.stdin.on("data", (chunk) => {
      if (chunk.includes(3)) shutdown();
    });
  }
}
main().catch(() => {
  console.error(
    "Startup failed. Check POSTGRES_URL, environment and Next build.",
  );
  process.exit(1);
});
