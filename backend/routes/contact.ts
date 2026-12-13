import type { Request } from "express";
import { CONTACT_BUDGETS } from "../../src/data/contactContent";
import { sessionUser } from "../lib/auth";
import { dispatchContactConfirmations } from "../lib/contact-email";
import { saveSubmission } from "../lib/database";
import { database } from "../supabase";
import { email, FormError, submissionKey, text } from "../lib/forms";

export async function submitContact(fields: Record<string, unknown>, req: Request) {
  const budget = text(fields.budget, "your budget");
  if (!CONTACT_BUDGETS.includes(budget)) throw new FormError("Select a budget from the list.");
  const key = submissionKey(req);
  const recipient = email(fields.email);
  if (/[\x00-\x1f\x7f<>,;:"\\()[\]]/u.test(recipient)) throw new FormError("Enter a single email address.");
  const inquiry = {
    firstName: text(fields.firstName, "your first name"),
    lastName: text(fields.lastName, "your last name"),
    email: recipient,
    phone: text(fields.phone, "your phone number", 64, false),
    project: text(fields.project, "your project details", 5000),
    budget,
  };
  const sql = await database();
  const confirmation = await sql.begin(async tx => {
    const user = await sessionUser(tx, req);
    // A session can expire or change in another tab while someone is writing.
    if (fields.expectedAccountEmail !== undefined && fields.expectedAccountEmail !== (user?.email ?? "")) {
      throw new FormError("Your login changed. Check the account shown and send your message again.", 401);
    }
    return saveSubmission(tx, "contact", key, inquiry, { userId: user?.id, queueConfirmation: true });
  });
  if (confirmation.confirmation_sent_at) return { message: `A confirmation email was sent to ${recipient}.` };
  if (confirmation.confirmation_due_at) {
    return { message: dispatchContactConfirmations()
      ? `We’ll email a confirmation to ${recipient}.`
      : "Email confirmation is delayed. There’s no need to submit your request again." };
  }
}
