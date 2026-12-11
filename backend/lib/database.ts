import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { FormError } from "./forms";

const cache = globalThis as typeof globalThis & { haloFormsDatabase?: DatabaseSync };

function database(): DatabaseSync {
  if (cache.haloFormsDatabase) return cache.haloFormsDatabase;
  const filename = resolve(process.env.HALOLAB_DB_PATH || join(homedir(), ".halolab", "submissions.sqlite"));
  mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS submissions (
        kind TEXT NOT NULL CHECK (kind IN ('contact', 'referral')),
        request_key TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (kind, request_key)
      );
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        email TEXT NOT NULL PRIMARY KEY,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    cache.haloFormsDatabase = db;
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export function saveSubmission(kind: "contact" | "referral", key: string, fields: Record<string, string>) {
  const db = database();
  const payload = JSON.stringify(fields);
  const result = db.prepare(`
    INSERT INTO submissions (kind, request_key, payload) VALUES (?, ?, ?)
    ON CONFLICT (kind, request_key) DO NOTHING
  `).run(kind, key, payload);
  if (!result.changes) {
    const saved = db.prepare("SELECT payload FROM submissions WHERE kind = ? AND request_key = ?").get(kind, key);
    if (saved?.payload !== payload) throw new FormError("This submission key was already used for another request.", 409);
  }
}

export function subscribe(address: string) {
  database().prepare("INSERT INTO newsletter_subscribers (email) VALUES (?) ON CONFLICT (email) DO NOTHING").run(address);
}
