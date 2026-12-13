import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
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

export function submissionKey(req: Request): string {
  const key = req.headers["idempotency-key"];
  if (key === undefined) return randomUUID();
  if (typeof key !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(key)) {
    throw new FormError("Invalid submission key.", 400);
  }
  return key;
}

export function sendApiError(res: Response, error: unknown, message: string) {
  if (error instanceof FormError) return res.status(error.status).json({ error: error.message });
  console.error(message, error instanceof Error ? error.message : "storage error");
  return res.status(503).json({ error: message });
}
