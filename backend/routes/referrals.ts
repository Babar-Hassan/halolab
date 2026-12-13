import type { Request } from "express";
import { saveSubmission } from "../lib/database";
import { database } from "../supabase";
import { email, FormError, submissionKey, text } from "../lib/forms";

export async function submitReferral(fields: Record<string, unknown>, req: Request) {
  const referrerEmail = email(fields.referrerEmail);
  const friendEmail = email(fields.friendEmail, "your friend’s email address");
  if (referrerEmail === friendEmail) throw new FormError("Use a different email address for your friend.");
  const key = submissionKey(req);
  const referral = {
    referrerName: text(fields.referrerName, "your name"),
    referrerEmail,
    friendName: text(fields.friendName, "your friend’s name"),
    friendEmail,
  };
  await saveSubmission(await database(), "referral", key, referral);
}
