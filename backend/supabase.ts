import postgres, { type Sql } from "postgres";
import { FormError } from "./lib/forms";
import { supabaseRootCA } from "./supabase-root-ca";

let ready: Promise<Sql> | undefined;

async function connect(url: string) {
  const endpoint = new URL(url);
  const useSupabaseCA = !endpoint.searchParams.has("sslrootcert") && (
    endpoint.hostname.endsWith(".pooler.supabase.com") || endpoint.hostname.endsWith(".supabase.co")
  );
  const sql = postgres(url, {
    ssl: useSupabaseCA ? { ca: supabaseRootCA, rejectUnauthorized: true } : "verify-full",
    max: 4,
    max_pipeline: 1,
    prepare: false,
    connect_timeout: 10,
    idle_timeout: 30,
    onnotice: () => {},
  });
  try {
    await sql.begin(async tx => {
      await tx.file(new URL("./schema.sql", import.meta.url)).simple();
    });
    return sql;
  } catch (error) {
    await sql.end({ timeout: 1 });
    throw error;
  }
}

export function database(): Promise<Sql> {
  if (ready) return ready;
  const url = process.env.SUPABASE_DATABASE_URL?.trim();
  if (!url) throw new FormError("The Supabase database hasn’t been connected yet.", 503);
  ready = connect(url).catch(error => {
    ready = undefined;
    throw error;
  });
  return ready;
}
