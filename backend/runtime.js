const { Pool } = require("pg");
const { api } = require("./routes/api");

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
    idleTimeoutMillis: 60000,
    connectionTimeoutMillis: 8000,
  });
  const configured = APP_ORIGIN?.replace(/\/$/, "");
  const origin = dev
    ? (configured || "http://localhost:3000").replace(/:\d+$/, "") + ":" + port
    : configured;
  const key = APP_JWT_SECRET;
  if (!key || key.length < 32 || (!dev && !origin?.startsWith("https://")))
    throw Error("Configure APP_ORIGIN and APP_JWT_SECRET");
  const handler = api(pool, key, origin, dev);
  return { pool, handler, origin };
}
module.exports = { createRuntime };
