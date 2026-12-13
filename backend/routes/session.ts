import type { Request, Response } from "express";
import { currentAccount } from "../lib/auth";
import { sendApiError } from "../lib/forms";

export async function session(req: Request, res: Response) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET to check your session." });
  }
  try {
    return res.status(200).json({ ok: true, account: await currentAccount(req) });
  } catch (error) {
    return sendApiError(res, error, "Couldn’t load your account. Please try again.");
  }
}
