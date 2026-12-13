import { createHash } from "node:crypto";
import { createTransport } from "nodemailer";
import { database } from "../supabase";

// The site owner receives a copy of every contact request here.
// Override with CONTACT_NOTIFICATION_EMAIL in the backend environment.
const DEFAULT_NOTIFICATION_EMAIL = "babarhasasan200@gmail.com";

type ContactPayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  project?: string;
  budget?: string;
};

type ContactJob = {
  requestKey: string;
  recipient: string;
  payload: ContactPayload;
  createdAt: string | Date;
  confirmationSentAt: string | Date | null;
  ownerNotificationSentAt: string | Date | null;
};

type EmailPhase = "receipt" | "owner";
type SendEmail = (job: ContactJob, phase: EmailPhase) => Promise<unknown>;

let sendEmail: SendEmail | undefined;
let running = false;

function isPermanentRecipientFailure(error: unknown) {
  const { command, responseCode } = error as { command?: string; responseCode?: number };
  return command === "RCPT TO" && typeof responseCode === "number" && responseCode >= 500;
}

function fullName(payload: ContactPayload) {
  return [payload.firstName, payload.lastName].filter(Boolean).join(" ").trim();
}

function formatInquiry(job: ContactJob) {
  const name = fullName(job.payload) || "Unknown";
  return [
    `Name: ${name}`,
    `Email: ${job.payload.email ?? job.recipient}`,
    job.payload.phone ? `Phone: ${job.payload.phone}` : null,
    `Budget: ${job.payload.budget ?? "—"}`,
    `Project: ${job.payload.project ?? "—"}`,
    `Submitted: ${new Date(job.createdAt).toUTCString()}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function deliverDueEmails(send: SendEmail) {
  const sql = await database();
  while (true) {
    // Reserve one receipt across all server instances; a stopped worker's reservation expires.
    const [job] = await sql<ContactJob[]>`
      WITH due AS (
        SELECT request_key FROM halolab.submissions WHERE kind = 'contact' AND confirmation_due_at <= now()
        ORDER BY confirmation_due_at, request_key LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE halolab.submissions AS s SET confirmation_due_at = now() + interval '10 minutes'
      FROM due WHERE s.kind = 'contact' AND s.request_key = due.request_key
      RETURNING s.request_key AS "requestKey",
                s.payload->>'email' AS recipient,
                s.payload,
                s.created_at AS "createdAt",
                s.confirmation_sent_at AS "confirmationSentAt",
                s.owner_notification_sent_at AS "ownerNotificationSentAt"
    `;
    if (!job) return;

    let receiptDone = Boolean(job.confirmationSentAt);
    let ownerDone = Boolean(job.ownerNotificationSentAt);

    if (!receiptDone) {
      try {
        await send(job, "receipt");
        await sql`
          UPDATE halolab.submissions SET confirmation_sent_at = now(), confirmation_failed_at = NULL
          WHERE kind = 'contact' AND request_key = ${job.requestKey}
        `;
        receiptDone = true;
      } catch (error) {
        if (isPermanentRecipientFailure(error)) {
          await sql`
            UPDATE halolab.submissions SET confirmation_failed_at = now()
            WHERE kind = 'contact' AND request_key = ${job.requestKey} AND confirmation_sent_at IS NULL
          `;
          console.warn("Contact confirmation recipient was rejected by the mail server.");
          receiptDone = true;
        } else {
          const { responseCode, code } = error as { responseCode?: number; code?: string };
          console.warn("Contact confirmation delayed; check SMTP settings. Will retry:", responseCode ?? code ?? "mail error");
        }
      }
    }

    if (!ownerDone) {
      try {
        await send(job, "owner");
        await sql`
          UPDATE halolab.submissions SET owner_notification_sent_at = now(), owner_notification_failed_at = NULL
          WHERE kind = 'contact' AND request_key = ${job.requestKey}
        `;
        ownerDone = true;
      } catch (error) {
        if (isPermanentRecipientFailure(error)) {
          await sql`
            UPDATE halolab.submissions SET owner_notification_failed_at = now()
            WHERE kind = 'contact' AND request_key = ${job.requestKey} AND owner_notification_sent_at IS NULL
          `;
          console.warn("Owner notification recipient was rejected by the mail server.");
          ownerDone = true;
        } else {
          const { responseCode, code } = error as { responseCode?: number; code?: string };
          console.warn("Owner notification delayed; check SMTP settings. Will retry:", responseCode ?? code ?? "mail error");
        }
      }
    }

    if (receiptDone && ownerDone) {
      await sql`
        UPDATE halolab.submissions SET confirmation_due_at = NULL
        WHERE kind = 'contact' AND request_key = ${job.requestKey}
      `;
    }
  }
}

export function dispatchContactConfirmations() {
  if (!sendEmail) return false;
  if (!running) {
    running = true;
    void deliverDueEmails(sendEmail)
      .catch(() => console.error("Couldn’t update the contact email queue in Supabase. Will retry."))
      .finally(() => { running = false; });
  }
  return true;
}

export function startContactConfirmations() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    console.info("Contact emails will stay queued until SMTP_USER and SMTP_PASS are set in the backend environment.");
    return;
  }
  const from = process.env.SMTP_FROM?.trim() || user;
  const notification = process.env.CONTACT_NOTIFICATION_EMAIL?.trim() || DEFAULT_NOTIFICATION_EMAIL;
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const isEmail = (value: string) => /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(value);
  if (!isEmail(from) || !isEmail(notification) || !Number.isInteger(port) || port < 1 || port > 65535) {
    console.error("Contact emails are paused. Check SMTP_FROM, CONTACT_NOTIFICATION_EMAIL and SMTP_PORT.");
    return;
  }
  const transport = createTransport({
    host, port, secure: port === 465, requireTLS: true, auth: { user, pass },
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000,
  });
  const domain = from.split("@")[1];

  sendEmail = async (job, phase) => {
    const name = fullName(job.payload) || "there";
    const details = formatInquiry(job);
    const messageKey = createHash("sha256").update(job.requestKey).digest("hex");

    if (phase === "receipt") {
      await transport.sendMail({
        from: { name: "Halo Lab", address: from },
        to: { name: fullName(job.payload), address: job.recipient },
        replyTo: { name: "Halo Lab", address: from },
        messageId: `<contact.receipt.${messageKey}@${domain}>`,
        subject: "We received your Halo Lab inquiry",
        text: `Hi ${name},\n\nThank you for contacting Halo Lab. Your project inquiry has been submitted successfully. Our team will review your request and get back to you.\n\nHere is a copy of your request:\n\n${details}\n\nThe Halo Lab team`,
      });
      return;
    }

    await transport.sendMail({
      from: { name: "Halo Lab Website", address: from },
      to: { name: "Babar Hasan", address: notification },
      replyTo: { name: fullName(job.payload) || job.recipient, address: job.recipient },
      messageId: `<contact.owner.${messageKey}@${domain}>`,
      subject: `New contact request from ${fullName(job.payload) || job.recipient}`,
      text: `A new project inquiry was submitted on the Halo Lab website.\n\n${details}`,
    });
  };

  dispatchContactConfirmations();
  setInterval(dispatchContactConfirmations, 60_000).unref();
}
