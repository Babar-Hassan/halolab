import { subscribe } from "../../lib/database";
import { email, postForm } from "../../lib/forms";

export const config = { api: { bodyParser: { sizeLimit: "4kb" } } };

export default postForm((fields) => {
  subscribe(email(fields.email));
});
