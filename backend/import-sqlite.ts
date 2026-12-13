import { homedir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { TransactionSql } from "postgres";
import { loadBackendEnv } from "./env";
import { saveSubmission, subscribe } from "./lib/database";
import { database } from "./supabase";

function sqliteTimestamp(value: unknown) {
  // CURRENT_TIMESTAMP in the old schema is UTC, with no zone in the stored text.
  return new Date(String(value).replace(" ", "T") + "Z");
}

async function copyRecords(source: DatabaseSync, tx: TransactionSql) {
  const tables = source.prepare("SELECT name FROM sqlite_schema WHERE type = 'table'").all().map(row => row.name);
  const accounts = new Map<number, number>();
  function owner(id: unknown) {
    const mapped = accounts.get(Number(id));
    if (mapped === undefined) throw new Error("A local record refers to a missing account. No records were imported.");
    return mapped;
  }
  if (tables.includes("users")) {
    for (const row of source.prepare("SELECT * FROM users").all()) {
      const [user] = await tx<{ id: number }[]>`
        INSERT INTO halolab.users (email, password_salt, password_hash, created_at)
        VALUES (${String(row.email)}, ${String(row.password_salt)}, ${String(row.password_hash)}, ${sqliteTimestamp(row.created_at)})
        ON CONFLICT (email) DO NOTHING RETURNING id
      `;
      if (!user) throw new Error("A local account email already exists in Supabase. No records were imported.");
      accounts.set(Number(row.id), user.id);
    }
  }
  if (tables.includes("login_sessions")) {
    for (const row of source.prepare("SELECT * FROM login_sessions ORDER BY id").all()) {
      // Preserve history, but require a fresh login against the hosted database.
      await tx`
        INSERT INTO halolab.login_sessions (user_id, logged_in_at, expires_at, logged_out_at)
        VALUES (${owner(row.user_id)}, to_timestamp(${Number(row.logged_in_at)}), to_timestamp(${Number(row.expires_at)}),
                to_timestamp(${row.logged_out_at == null ? null : Number(row.logged_out_at)}))
      `;
    }
  }
  for (const row of source.prepare("SELECT * FROM submissions").all()) {
    if (row.kind !== "contact" && row.kind !== "referral") throw new Error("Unknown local form kind.");
    await saveSubmission(tx, row.kind, String(row.request_key), JSON.parse(String(row.payload)), {
      userId: row.user_id == null ? null : owner(row.user_id), createdAt: sqliteTimestamp(row.created_at),
    });
  }
  for (const row of source.prepare("SELECT * FROM newsletter_subscribers").all()) {
    await subscribe(tx, String(row.email), sqliteTimestamp(row.created_at));
  }
}

async function run() {
  loadBackendEnv(process.env.NODE_ENV ?? "development");
  const sql = await database();
  try {
    const source = new DatabaseSync(process.env.HALOLAB_DB_PATH || join(homedir(), ".halolab", "submissions.sqlite"), { readOnly: true });
    try {
      source.exec("BEGIN");
      const imported = await sql.begin(async tx => {
        await tx`SELECT pg_advisory_xact_lock(131336, 1)`;
        await tx`CREATE TABLE IF NOT EXISTS halolab.imports (name text PRIMARY KEY, completed_at timestamptz NOT NULL DEFAULT now())`;
        const claim = await tx`INSERT INTO halolab.imports (name) VALUES ('sqlite') ON CONFLICT DO NOTHING RETURNING name`;
        if (!claim.length) return false;
        await copyRecords(source, tx);
        return true;
      });
      console.log(imported ? "Import complete. Open Supabase → Table Editor → halolab." : "The SQLite import has already completed for this project.");
    } finally {
      source.close();
    }
  } finally {
    await sql.end();
  }
}

run().catch(error => {
  console.error("Import failed:", error instanceof Error ? error.message : "database error");
  process.exitCode = 1;
});
