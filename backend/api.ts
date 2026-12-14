import cookieParser from "cookie-parser";
import express, { type ErrorRequestHandler, type Request, type Response } from "express";
import { login, logout, register, resendVerification, verifyEmail } from "./lib/auth";
import { subscribe } from "./lib/database";
import { database } from "./supabase";
import { email, sendApiError } from "./lib/forms";
import { submitContact } from "./routes/contact";
import { submitReferral } from "./routes/referrals";
import { session } from "./routes/session";

const api = express.Router();
api.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
api.use(cookieParser());

type FormResult = Record<string, unknown> | void;

function postForm(
  path: string,
  limit: string,
  save: (fields: Record<string, unknown>, req: Request, res: Response) => FormResult | Promise<FormResult>,
  failureMessage = "We couldn’t save your submission. Please try again.",
) {
  api.route(path)
    .post(express.json({ limit, strict: false }), async (req, res) => {
      if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
        return res.status(415).json({ error: "Send the form as application/json." });
      }
      if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({ error: "Expected a JSON object." });
      }
      try {
        const result = await save(req.body, req, res);
        return res.json({ ok: true, ...result });
      } catch (error) {
        return sendApiError(res, error, failureMessage);
      }
    })
    .all((_req, res) => res.set("Allow", "POST").status(405).json({ error: "Use POST to submit this form." }));
}

postForm("/contact", "64kb", submitContact);
postForm("/newsletter", "4kb", async fields => {
  const address = email(fields.email);
  await subscribe(await database(), address);
});
postForm("/referrals", "16kb", submitReferral);
postForm("/auth/register", "4kb", register, "Couldn’t create your account. Please try again.");
postForm("/auth/resend", "4kb", resendVerification, "Couldn’t send the email. Please try again.");
postForm("/auth/login", "4kb", login, "Couldn’t log in. Please try again.");
postForm("/auth/logout", "4kb", logout, "Couldn’t log out. Please try again.");
api.get("/auth/verify", async (req, res) => {
  try {
    await verifyEmail(req, res);
  } catch (error) {
    sendApiError(res, error, "Couldn’t verify your email. Please try again.");
  }
});
api.all("/auth/session", session);
api.use((_req, res) => res.status(404).json({ error: "API endpoint not found." }));

const handleBodyError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  switch (error.status) {
    case 400: return res.status(400).json({ error: "Invalid JSON body." });
    case 413: return res.status(413).json({ error: "Request body is too large." });
    case 415: return res.status(415).json({ error: "Unsupported request encoding." });
    default: return sendApiError(res, error, "Couldn’t read your request. Please try again.");
  }
};
api.use(handleBodyError);

export default api;
