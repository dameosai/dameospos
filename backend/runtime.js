const { Pool } = require("pg");
const { randomBytes } = require("node:crypto");
const { api } = require("./api");

function createRuntime(dev = false, port = 3000) {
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
            require("node:path").join(process.cwd(), "backend", "supabase-ca.crt"),
          ),
    },
    max: 6,
    connectionTimeoutMillis: 8000,
  });
  const origin = dev ? "http://localhost:" + port : APP_ORIGIN?.replace(/\/$/, "");
  const key = APP_JWT_SECRET || (dev ? randomBytes(48).toString("hex") : "");
  if (!key || key.length < 32 || (!dev && !origin?.startsWith("https://")))
    throw Error("Configure APP_ORIGIN and APP_JWT_SECRET");
  const handler = api(pool, key, origin, dev);
  return { pool, handler, origin };
}
module.exports = { createRuntime };
