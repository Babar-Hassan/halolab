import type { ISql } from "postgres";
import { FormError } from "./forms";

type SubmissionOptions = { userId?: number | null; createdAt?: Date; queueConfirmation?: boolean };
type Confirmation = { confirmation_due_at: Date | null; confirmation_sent_at: Date | null };

export async function saveSubmission(
  sql: ISql,
  kind: "contact" | "referral",
  key: string,
  fields: Record<string, string>,
  { userId = null, createdAt, queueConfirmation = false }: SubmissionOptions = {},
) {
  const payload = sql.json(fields);
  const [inserted] = await sql<Confirmation[]>`
    INSERT INTO halolab.submissions (kind, request_key, payload, user_id, created_at, confirmation_due_at)
    VALUES (${kind}, ${key}, ${payload}, ${userId}, coalesce(${createdAt ?? null}::timestamptz, now()),
            ${queueConfirmation ? sql`now()` : null})
    ON CONFLICT (kind, request_key) DO NOTHING RETURNING confirmation_due_at, confirmation_sent_at
  `;
  if (inserted) return inserted;
  const [same] = await sql<Confirmation[]>`
    SELECT confirmation_due_at, confirmation_sent_at FROM halolab.submissions WHERE kind = ${kind} AND request_key = ${key}
    AND payload = ${payload} AND user_id IS NOT DISTINCT FROM ${userId}::integer
  `;
  if (!same) throw new FormError("This submission key was already used for another request.", 409);
  return same;
}

export async function subscribe(sql: ISql, address: string, createdAt: Date | null = null) {
  await sql`
    INSERT INTO halolab.newsletter_subscribers (email, created_at)
    VALUES (${address}, coalesce(${createdAt}::timestamptz, now())) ON CONFLICT (email) DO NOTHING
  `;
}
