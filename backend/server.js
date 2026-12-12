const dev = process.argv.includes("--dev");
process.env.NODE_ENV = dev ? "development" : "production";
const next = require("next");
const { createRuntime } = require("./runtime");
const { createServer } = require("node:http");
async function main() {
  const port = Number(process.env.PORT || 3000);
  const hostname = dev ? "127.0.0.1" : "0.0.0.0";
  const server = createServer();
  const app = next({ dev, hostname, port, httpServer: server });
  await app.prepare();
  const { pool, handler, origin } = createRuntime(dev, port);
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
