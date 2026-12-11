import { CONTACT_BUDGETS } from "../../../src/data/contactContent";
import { saveSubmission } from "../../lib/database";
import { email, FormError, postForm, submissionKey, text } from "../../lib/forms";

export const config = { api: { bodyParser: { sizeLimit: "64kb" } } };

export default postForm((fields, req) => {
  const budget = text(fields.budget, "your budget");
  if (!CONTACT_BUDGETS.includes(budget)) throw new FormError("Select a budget from the list.");
  saveSubmission("contact", submissionKey(req), {
    firstName: text(fields.firstName, "your first name"),
    lastName: text(fields.lastName, "your last name"),
    email: email(fields.email),
    phone: text(fields.phone, "your phone number", 64, false),
    project: text(fields.project, "your project details", 5000),
    budget,
  });
});
