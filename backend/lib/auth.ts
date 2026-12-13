import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import type { ISql } from "postgres";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, type ContactAccount } from "../../src/data/contactAccount";
import { database } from "../supabase";
import { email, FormError } from "./forms";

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

export async function register(fields: Record<string, unknown>, req: Request, res: Response) {
  const address = email(fields.email);
  const password = fields.password;
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new FormError(`Use a password between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`);
  }
  const salt = randomBytes(16).toString("hex");
  const hash = await passwordHash(password, salt);
  return startSession(req, res, address, async sql => {
    const [user] = await sql<{ id: number }[]>`
      INSERT INTO halolab.users (email, password_salt, password_hash) VALUES (${address}, ${salt}, ${hash.toString("hex")})
      ON CONFLICT (email) DO NOTHING RETURNING id
    `;
    if (!user) throw new FormError("An account with that email already exists. Log in instead.", 409);
    return user.id;
  });
}

export async function login(fields: Record<string, unknown>, req: Request, res: Response) {
  const address = email(fields.email);
  const password = fields.password;
  const invalid = new FormError("Incorrect email or password.", 401);
  if (typeof password !== "string" || !password || password.length > MAX_PASSWORD_LENGTH) throw invalid;

  const sql = await database();
  const [user] = await sql<{ id: number; password_salt: string; password_hash: string }[]>`
    SELECT id, password_salt, password_hash FROM halolab.users WHERE email = ${address}
  `;
  // Do the same expensive password check for unknown addresses.
  const hash = await passwordHash(password, user?.password_salt ?? "00".repeat(16));
  if (!user || !timingSafeEqual(hash, Buffer.from(user.password_hash, "hex"))) throw invalid;
  return startSession(req, res, address, () => user.id);
}

export async function logout(_fields: Record<string, unknown>, req: Request, res: Response) {
  if (req.cookies[COOKIE_NAME]) await closeSession(await database(), req);
  setSessionCookie(res, "", 0);
  return { account: null };
}
