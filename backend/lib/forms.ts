import { randomUUID } from "node:crypto";
import type { NextApiHandler, NextApiRequest } from "next";
import { EMAIL_PATTERN } from "../../src/data/contactContent";

export class FormError extends Error {
  constructor(message: string, readonly status = 422) {
    super(message);
  }
}

export function text(value: unknown, label: string, maxLength = 256, required = true): string {
  if (!required && value == null) return "";
  if (typeof value !== "string" || (required && !value.trim())) {
    throw new FormError(`Enter ${label}.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) throw new FormError(`Use at most ${maxLength} characters for ${label}.`);
  return trimmed;
}

export function email(value: unknown, label = "your email address"): string {
  const address = text(value, label).toLowerCase();
  if (!EMAIL_PATTERN.test(address)) throw new FormError(`Check ${label} and try again.`);
  return address;
}

export function submissionKey(req: NextApiRequest): string {
  const key = req.headers["idempotency-key"];
  if (key === undefined) return randomUUID();
  if (typeof key !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(key)) {
    throw new FormError("Invalid submission key.", 400);
  }
  return key;
}

export function postForm(save: (fields: Record<string, unknown>, req: NextApiRequest) => void): NextApiHandler {
  return (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ error: "Use POST to submit this form." });
    }
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return res.status(415).json({ error: "Send the form as application/json." });
    }
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ error: "Expected a JSON object." });
    }
    try {
      save(req.body, req);
      return res.status(200).json({ ok: true });
    } catch (error) {
      if (error instanceof FormError) return res.status(error.status).json({ error: error.message });
      console.error("Could not save a form submission:", error instanceof Error ? error.message : "storage error");
      return res.status(503).json({ error: "We couldn’t save your submission. Please try again." });
    }
  };
}
