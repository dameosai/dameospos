import { createRuntime } from "../../../backend/runtime";

// Express owns JSON parsing and multipart upload limits.
export const config = { api: { bodyParser: false, externalResolver: true } };

let runtime;
export default async function handler(req, res) {
  try {
    runtime ??= createRuntime(process.env.NODE_ENV === "development", Number(process.env.PORT || 3000));
    if (process.env.VERCEL === "1") runtime.handler.set("trust proxy", 1);
  } catch {
    console.error("Check POSTGRES_URL, APP_ORIGIN, APP_JWT_SECRET and database CA.");
    res.status(503).json({ error: "API configuration missing or invalid." });
    return;
  }
  await new Promise((resolve) => {
    res.once("finish", resolve);
    res.once("close", resolve);
    runtime.handler(req, res);
  });
}
