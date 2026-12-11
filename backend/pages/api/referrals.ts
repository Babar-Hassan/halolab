import { saveSubmission } from "../../lib/database";
import { email, FormError, postForm, submissionKey, text } from "../../lib/forms";

export const config = { api: { bodyParser: { sizeLimit: "16kb" } } };

export default postForm((fields, req) => {
  const referrerEmail = email(fields.referrerEmail);
  const friendEmail = email(fields.friendEmail, "your friend’s email address");
  if (referrerEmail === friendEmail) throw new FormError("Use a different email address for your friend.");
  saveSubmission("referral", submissionKey(req), {
    referrerName: text(fields.referrerName, "your name"),
    referrerEmail,
    friendName: text(fields.friendName, "your friend’s name"),
    friendEmail,
  });
});
