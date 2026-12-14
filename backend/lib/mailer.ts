import { createTransport, type Transporter } from "nodemailer";
import { FormError } from "./forms";

let transport: Transporter | undefined;

// Same SMTP settings as the contact-form emails (SMTP_USER / SMTP_PASS on the server).
export async function sendMail(to: string, subject: string, text: string, html: string) {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) throw new FormError("Email isn’t set up on the server yet, so we can’t send a verification link.", 503);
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
    const { command, responseCode } = error as { command?: string; responseCode?: number };
    if (command === "RCPT TO" && typeof responseCode === "number" && responseCode >= 500) {
      throw new FormError("That email address doesn’t exist. Check it and try again.");
    }
    console.error("Verification email failed:", responseCode ?? (error as { code?: string }).code ?? "mail error");
    throw new FormError("We couldn’t send the verification email. Please try again in a moment.", 503);
  }
}
