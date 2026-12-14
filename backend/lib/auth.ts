import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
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

const VERIFY_HOURS = 24;

function appUrl(req: Request) {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, "");
  return configured || `${req.protocol}://${req.get("host")}`;
}

async function sendVerification(req: Request, address: string, token: string) {
  const link = `${appUrl(req)}/api/auth/verify?token=${token}`;
  await sendMail(
    address,
    "Verify your Halo Lab account",
    `Welcome to Halo Lab!\n\nConfirm your email address to activate your account:\n${link}\n\nThis link expires in ${VERIFY_HOURS} hours. If you didn’t create an account, you can ignore this email.`,
    `<p>Welcome to Halo Lab!</p><p>Confirm your email address to activate your account:</p><p><a href="${link}">Verify my email</a></p><p>This link expires in ${VERIFY_HOURS} hours. If you didn’t create an account, you can ignore this email.</p>`,
  );
}

const CHECK_INBOX = "We’ve sent a verification link to your email. Open it to activate your account, then log in.";

export async function register(fields: Record<string, unknown>, req: Request, _res: Response) {
  const address = email(fields.email);
  const password = fields.password;
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new FormError(`Use a password between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`);
  }
  const salt = randomBytes(16).toString("hex");
  const hash = await passwordHash(password, salt);
  const token = randomBytes(32).toString("hex");
  const sql = await database();
  // An address that never verified keeps its original password; we only issue a fresh link to its inbox.
  const [user] = await sql<{ id: number }[]>`
    INSERT INTO halolab.users (email, password_salt, password_hash, email_verified, verify_token_hash, verify_expires_at)
    VALUES (${address}, ${salt}, ${hash.toString("hex")}, false, ${tokenHash(token)}, now() + ${VERIFY_HOURS}::int * interval '1 hour')
    ON CONFLICT (email) DO UPDATE
      SET verify_token_hash = EXCLUDED.verify_token_hash, verify_expires_at = EXCLUDED.verify_expires_at
      WHERE halolab.users.email_verified = false
    RETURNING id
  `;
  if (!user) throw new FormError("An account with that email already exists. Log in instead.", 409);
  await sendVerification(req, address, token);
  return { verify: true, message: CHECK_INBOX };
}

export async function resendVerification(fields: Record<string, unknown>, req: Request, _res: Response) {
  const address = email(fields.email);
  const token = randomBytes(32).toString("hex");
  const sql = await database();
  // At most one new link per minute per account; unknown or already-verified addresses get the same reply.
  const [user] = await sql<{ id: number }[]>`
    UPDATE halolab.users
    SET verify_token_hash = ${tokenHash(token)}, verify_expires_at = now() + ${VERIFY_HOURS}::int * interval '1 hour'
    WHERE email = ${address} AND email_verified = false
      AND (verify_expires_at IS NULL OR verify_expires_at < now() + ${VERIFY_HOURS}::int * interval '1 hour' - interval '1 minute')
    RETURNING id
  `;
  if (user) await sendVerification(req, address, token);
  return { verify: true, message: CHECK_INBOX };
}

export async function verifyEmail(req: Request, res: Response) {
  const token = typeof req.query.token === "string" ? req.query.token : "";
  let verified = false;
  if (/^[0-9a-f]{64}$/.test(token)) {
    const sql = await database();
    const rows = await sql`
      UPDATE halolab.users SET email_verified = true, verify_token_hash = NULL, verify_expires_at = NULL
      WHERE verify_token_hash = ${tokenHash(token)} AND verify_expires_at > now() RETURNING id
    `;
    verified = rows.length > 0;
  }
  res.redirect(303, `/login?verified=${verified ? 1 : 0}`);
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
  if (!user.email_verified) throw new FormError("Please verify your email first. Check your inbox for the verification link.", 403);
  return startSession(req, res, address, () => user.id);
}

export async function logout(_fields: Record<string, unknown>, req: Request, res: Response) {
  if (req.cookies[COOKIE_NAME]) await closeSession(await database(), req);
  setSessionCookie(res, "", 0);
  return { account: null };
}
