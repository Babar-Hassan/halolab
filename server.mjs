import express from "express";
import next from "next";
import { access } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: { port: { type: "string" }, host: { type: "string" } } });
const port = Number(values.port ?? process.env.PORT ?? 3000);
const host = values.host ?? "0.0.0.0";
const dist = fileURLToPath(new URL("./dist/", import.meta.url));
await access(join(dist, "index.html"));

const backend = next({ dev: false, dir: fileURLToPath(new URL("./backend/", import.meta.url)), hostname: host, port });
await backend.prepare();

const app = express();
app.disable("x-powered-by");
const handleNext = backend.getRequestHandler();
app.all(["/api", "/api/*", "/_next/*"], (req, res, next) => handleNext(req, res).catch(next));
app.use(express.static(dist));
app.get("*", (req, res) => {
  if (extname(req.path) || !req.accepts("html")) return res.sendStatus(404);
  res.status(404).sendFile(join(dist, "index.html"));
});
app.listen(port, host, () => console.log(`Halo Lab is listening on http://${host}:${port}`));
