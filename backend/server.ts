import express from "express";
import { access } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import api from "./api";
import { loadBackendEnv } from "./env";
import { startContactConfirmations } from "./lib/contact-email";
import { database } from "./supabase";

const { values } = parseArgs({
  options: {
    port: { type: "string" },
    host: { type: "string" },
    "api-only": { type: "boolean", default: false },
  },
});
const mode = process.env.NODE_ENV ?? (values["api-only"] ? "development" : "production");
process.env.NODE_ENV = mode;
loadBackendEnv(mode);
if (process.env.SUPABASE_DATABASE_URL?.trim()) {
  database().then(() => console.log("Supabase ready: Table Editor → halolab → contact_inquiries / login_activity."))
    .catch(() => console.error("Couldn’t initialize Supabase. Check the Session pooler URI in SUPABASE_DATABASE_URL. Requests will retry."));
  startContactConfirmations();
} else {
  console.info("To save forms, set SUPABASE_DATABASE_URL in backend/.env.local and restart the server.");
}

const port = Number(values.port ?? process.env.PORT ?? 3000);
const host = values.host ?? "0.0.0.0";
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use("/api", api);

if (!values["api-only"]) {
  const dist = fileURLToPath(new URL("../dist/", import.meta.url));
  await access(join(dist, "index.html"));
  app.use(express.static(dist));
  app.get("*", (req, res) => {
    if (extname(req.path) || !req.accepts("html")) return res.sendStatus(404);
    res.status(404).sendFile(join(dist, "index.html"));
  });
}

app.listen(port, host, () => console.log(`Halo Lab is listening on http://${host}:${port}`));
