import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { resolveMx } from "node:dns/promises";
import type { Request, Response } from "express";
import type { ISql } from "postgres";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, type ContactAccount } from "../../src/data/contactAccount";
import { database } from "../supabase";
import { email, FormError } from "./forms";
import { sendMail } from "./mailer";

const COOKIE_NAME = "halolab_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;

function passwordHash(password: string, salt: string): Promise<Buffer> {
  const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
  return new Promise((resolve, reject) => {
    scrypt(password, Buffer.from(salt, "hex"), 64, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function setSessionCookie(res: Response, token: string, maxAgeSeconds: number) {
  res.cookie(COOKIE_NAME, token, {
    path: "/api",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: maxAgeSeconds * 1000,
  });
}

export async function sessionUser(sql: ISql, req: Request) {
  const token = req.cookies[COOKIE_NAME];
  if (typeof token !== "string" || !token) return null;
  const [user] = await sql<{ id: number; email: string }[]>`
    SELECT u.id, u.email FROM halolab.login_sessions AS s JOIN halolab.users AS u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash(token)} AND s.logged_out_at IS NULL AND s.expires_at > now()
    FOR SHARE OF s
  `;
  return user ?? null;
}

async function accountDetails(sql: ISql, id: number, address: string): Promise<ContactAccount> {
  const activity = await sql<ContactAccount["activity"]>`
    SELECT id, extract(epoch FROM logged_in_at)::float8 AS "loggedInAt",
           extract(epoch FROM logged_out_at)::float8 AS "loggedOutAt"
    FROM halolab.login_sessions WHERE user_id = ${id} ORDER BY logged_in_at DESC, id DESC LIMIT 5
  `;
  return { email: address, activity };
}

export async function currentAccount(req: Request) {
  if (!req.cookies[COOKIE_NAME]) return null;
  const sql = await database();
  return sql.begin(async tx => {
    const user = await sessionUser(tx, req);
    return user ? accountDetails(tx, user.id, user.email) : null;
  });
}

async function closeSession(sql: ISql, req: Request) {
  const token = req.cookies[COOKIE_NAME];
  if (typeof token === "string" && token) {
    await sql`
      UPDATE halolab.login_sessions SET token_hash = NULL, logged_out_at = now()
      WHERE token_hash = ${tokenHash(token)} AND expires_at > now()
    `;
  }
}

// Creating an account, rotating the browser's session, and recording its login commit together.
async function startSession(req: Request, res: Response, address: string, getUserId: (sql: ISql) => number | Promise<number>) {
  const sql = await database();
  const token = randomBytes(32).toString("hex");
  const account = await sql.begin(async tx => {
    const id = await getUserId(tx);
    await closeSession(tx, req);
    await tx`
      INSERT INTO halolab.login_sessions (user_id, token_hash, expires_at)
      VALUES (${id}, ${tokenHash(token)}, now() + ${SESSION_SECONDS}::int * interval '1 second')
    `;
    return accountDetails(tx, id, address);
  });
  setSessionCookie(res, token, SESSION_SECONDS);
  return { account };
}

const CODE_MINUTES = 10;
const MAX_CODE_ATTEMPTS = 5;
const CHECK_INBOX = "We’ve emailed you a 6-digit code. Enter it below to finish signing up.";

function codeHash(address: string, code: string) {
  return createHash("sha256").update(`${address}:${code}`).digest("hex");
}

async function hasMailServer(address: string) {
  try {
    return (await resolveMx(address.split("@")[1])).length > 0;
  } catch (error) {
    const { code } = error as { code?: string };
    if (code === "ENOTFOUND" || code === "ENODATA") return false;
    return true; // DNS trouble on our side: don't block the visitor
  }
}

async function sendCode(address: string, code: string) {
  await sendMail(
    address,
    `${code} is your Halo Lab verification code`,
    `Your Halo Lab verification code is ${code}\n\nIt expires in ${CODE_MINUTES} minutes. If you didn’t try to sign up, you can ignore this email.`,
    `<p>Your Halo Lab verification code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p><p>It expires in ${CODE_MINUTES} minutes. If you didn’t try to sign up, you can ignore this email.</p>`,
  );
}

export async function register(fields: Record<string, unknown>, _req: Request, _res: Response) {
  const address = email(fields.email);
  const password = fields.password;
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new FormError(`Use a password between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`);
  }
  if (!(await hasMailServer(address))) throw new FormError("Invalid email address.");
  const salt = randomBytes(16).toString("hex");
  const hash = await passwordHash(password, salt);
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const sql = await database();
  // An address that never verified keeps its original password; we only issue a fresh code to its inbox.
  const [user] = await sql<{ id: number }[]>`
    INSERT INTO halolab.users (email, password_salt, password_hash, email_verified, verify_token_hash, verify_expires_at, verify_attempts)
    VALUES (${address}, ${salt}, ${hash.toString("hex")}, false, ${codeHash(address, code)}, now() + ${CODE_MINUTES}::int * interval '1 minute', 0)
    ON CONFLICT (email) DO UPDATE
      SET verify_token_hash = EXCLUDED.verify_token_hash, verify_expires_at = EXCLUDED.verify_expires_at, verify_attempts = 0
      WHERE halolab.users.email_verified = false
    RETURNING id
  `;
  if (!user) throw new FormError("An account with that email already exists. Log in instead.", 409);
  await sendCode(address, code);
  return { verify: true, email: address, message: CHECK_INBOX };
}

export async function resendVerification(fields: Record<string, unknown>, _req: Request, _res: Response) {
  const address = email(fields.email);
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const sql = await database();
  // At most one new code per minute per account; unknown or already-verified addresses get the same reply.
  const [user] = await sql<{ id: number }[]>`
    UPDATE halolab.users
    SET verify_token_hash = ${codeHash(address, code)}, verify_attempts = 0,
        verify_expires_at = now() + ${CODE_MINUTES}::int * interval '1 minute'
    WHERE email = ${address} AND email_verified = false
      AND (verify_expires_at IS NULL OR verify_expires_at < now() + ${CODE_MINUTES}::int * interval '1 minute' - interval '1 minute')
    RETURNING id
  `;
  if (user) await sendCode(address, code);
  return { verify: true, email: address, message: CHECK_INBOX };
}

export async function verifyCode(fields: Record<string, unknown>, req: Request, res: Response) {
  const address = email(fields.email);
  const code = typeof fields.code === "string" ? fields.code.trim() : "";
  if (!/^\d{6}$/.test(code)) throw new FormError("Enter the 6-digit code.");
  const sql = await database();
  const [user] = await sql<{ id: number; email_verified: boolean; hash: string | null; fresh: boolean; attempts: number }[]>`
    SELECT id, email_verified, verify_token_hash AS hash, coalesce(verify_expires_at > now(), false) AS fresh, verify_attempts AS attempts
    FROM halolab.users WHERE email = ${address}
  `;
  if (!user) throw new FormError("Incorrect code.");
  if (user.email_verified) throw new FormError("This email is already verified. Log in instead.", 409);
  if (!user.hash || !user.fresh || user.attempts >= MAX_CODE_ATTEMPTS) {
    throw new FormError("That code has expired. Request a new one.");
  }
  if (user.hash !== codeHash(address, code)) {
    await sql`UPDATE halolab.users SET verify_attempts = verify_attempts + 1 WHERE id = ${user.id}`;
    throw new FormError("Incorrect code.");
  }
  return startSession(req, res, address, async tx => {
    const [verified] = await tx<{ id: number }[]>`
      UPDATE halolab.users SET email_verified = true, verify_token_hash = NULL, verify_expires_at = NULL, verify_attempts = 0
      WHERE id = ${user.id} AND verify_token_hash = ${codeHash(address, code)} RETURNING id
    `;
    if (!verified) throw new FormError("That code has expired. Request a new one.");
    return verified.id;
  });
}

export async function login(fields: Record<string, unknown>, req: Request, res: Response) {
  const address = email(fields.email);
  const password = fields.password;
  const invalid = new FormError("Incorrect email or password.", 401);
  if (typeof password !== "string" || !password || password.length > MAX_PASSWORD_LENGTH) throw invalid;

  const sql = await database();
  const [user] = await sql<{ id: number; password_salt: string; password_hash: string; email_verified: boolean }[]>`
    SELECT id, password_salt, password_hash, email_verified FROM halolab.users WHERE email = ${address}
  `;
  // Do the same expensive password check for unknown addresses.
  const hash = await passwordHash(password, user?.password_salt ?? "00".repeat(16));
  if (!user || !timingSafeEqual(hash, Buffer.from(user.password_hash, "hex"))) throw invalid;
  if (!user.email_verified) throw new FormError("Please verify your email first. Enter the code we emailed you.", 403);
  return startSession(req, res, address, () => user.id);
}

export async function logout(_fields: Record<string, unknown>, req: Request, res: Response) {
  if (req.cookies[COOKIE_NAME]) await closeSession(await database(), req);
  setSessionCookie(res, "", 0);
  return { account: null };
}
