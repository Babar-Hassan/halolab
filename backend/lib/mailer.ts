import { createTransport, type Transporter } from "nodemailer";
import { FormError } from "./forms";

let transport: Transporter | undefined;

// Option 1 (works on hosts that block SMTP, e.g. Render free): Brevo over HTTPS.
//   BREVO_API_KEY + BREVO_SENDER (a sender address verified in Brevo).
// Option 2: SMTP, using the same SMTP_USER / SMTP_PASS as the contact-form emails.
async function sendWithBrevo(to: string, subject: string, text: string, html: string) {
  const sender = (process.env.BREVO_SENDER || process.env.SMTP_FROM || process.env.SMTP_USER || "").trim();
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY!.trim(), "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "Halo Lab", email: sender }, to: [{ email: to }], subject, textContent: text, htmlContent: html }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    console.error("Brevo email failed:", response.status, (await response.text().catch(() => "")).slice(0, 300));
    throw new FormError(response.status === 400 ? "Invalid email address." : "We couldn’t send the verification email. Please try again in a moment.", response.status === 400 ? 422 : 503);
  }
}

export async function sendMail(to: string, subject: string, text: string, html: string) {
  if (process.env.BREVO_API_KEY?.trim()) return sendWithBrevo(to, subject, text, html);

  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) throw new FormError("Email isn’t set up on the server yet, so we can’t send a verification code.", 503);
  const port = Number(process.env.SMTP_PORT || 465);
  transport ??= createTransport({
    host: process.env.SMTP_HOST?.trim() || "smtp.gmail.com",
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  try {
    await transport.sendMail({
      from: { name: "Halo Lab", address: process.env.SMTP_FROM?.trim() || user },
      to,
      subject,
      text,
      html,
    });
  } catch (error) {
    const { command, responseCode, code, message } = error as { command?: string; responseCode?: number; code?: string; message?: string };
    if (command === "RCPT TO" && typeof responseCode === "number" && responseCode >= 500) {
      throw new FormError("Invalid email address.");
    }
    console.error("Verification email failed:", code ?? responseCode ?? "mail error", message ?? "");
    throw new FormError("We couldn’t send the verification email. Please try again in a moment.", 503);
  }
}
