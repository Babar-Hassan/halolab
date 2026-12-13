import dotenv from "dotenv";
import { expand } from "dotenv-expand";
import { fileURLToPath } from "node:url";

export function loadBackendEnv(mode: string) {
  const files = [`.env.${mode}.local`, ...(mode === "test" ? [] : [".env.local"]), `.env.${mode}`, ".env"];
  expand(dotenv.config({ path: files.map(name => fileURLToPath(new URL(`../backend/${name}`, import.meta.url))), quiet: true }));
}
