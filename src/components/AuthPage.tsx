import { type FormEvent, useEffect, useRef, useState } from "react";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../data/contactAccount";
import { EMAIL_PATTERN } from "../data/contactContent";
import "./contact.css";

type Mode = "login" | "register";

// Only same-site paths are allowed, so a crafted ?next= can't redirect elsewhere.
function destination() {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  return /^\/(?![/\\])/.test(next) ? next : "/contacts";
}

export default function AuthPage({ mode }: { mode: Mode }) {
  const login = mode === "login";
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const inFlight = useRef(false);
  const search = window.location.search;
  const verified = new URLSearchParams(search).get("verified");

  useEffect(() => {
    document.title = `${login ? "Log in" : "Sign up"} — Halo Lab`;
  }, [login]);

  // Already signed in: skip straight to where the visitor was going.
  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (result?.ok === true && result.account) window.location.replace(destination());
      })
      .catch(() => {})
      .finally(() => setBusy(false));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    setUnverifiedEmail("");
    const fields = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(fields.get("email")), password: String(fields.get("password")) }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        setError(result?.error ?? "Something went wrong. Please try again.");
        if (response.status === 403) setUnverifiedEmail(String(fields.get("email")));
        return;
      }
      if (result.verify) {
        setNotice(result.message);
        event.currentTarget.reset();
        return;
      }
      window.location.assign(destination());
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok === true) {
        setNotice(result.message);
        setUnverifiedEmail("");
        setError("");
      } else {
        setError(result?.error ?? "Couldn’t send the email. Please try again.");
      }
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="contact-page">
      <div className="contact-shell">
        <header className="contact-masthead">
          <a href="/" aria-label="Halo Lab home">
            <img src="/images/logo.svg" alt="Halo Lab" />
          </a>
        </header>
        <div className="contact-main auth-main">
          <div className="contact-card auth-card">
            <h1>{login ? "Log in" : "Create your account"}</h1>
            <form method="post" action={`/api/auth/${mode}`} aria-label={login ? "Log in" : "Sign up"} onSubmit={submit}>
              <fieldset className="contact-fields auth-fields" disabled={busy}>
                <div className="contact-line">
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    maxLength={256}
                    pattern={EMAIL_PATTERN.source}
                    placeholder=" "
                  />
                  <label htmlFor="auth-email">Email</label>
                </div>
                <div className="contact-line">
                  <input
                    id="auth-password"
                    name="password"
                    type="password"
                    required
                    placeholder=" "
                    autoComplete={login ? "current-password" : "new-password"}
                    minLength={login ? undefined : MIN_PASSWORD_LENGTH}
                    maxLength={MAX_PASSWORD_LENGTH}
                    aria-describedby={login ? undefined : "auth-password-hint"}
                  />
                  <label htmlFor="auth-password">Password</label>
                </div>
              </fieldset>
              {!login && (
                <p id="auth-password-hint" className="auth-note">
                  Use {MIN_PASSWORD_LENGTH}–{MAX_PASSWORD_LENGTH} characters for your password.
                </p>
              )}
              {verified === "1" && <p className="auth-success" role="status">Email verified! You can log in now.</p>}
              {verified === "0" && <p className="contact-account-error" role="alert">That verification link is invalid or has expired. Sign up again or log in to get a new one.</p>}
              {notice && <p className="auth-success" role="status">{notice}</p>}
              {error && <p className="contact-account-error" role="alert">{error}</p>}
              {unverifiedEmail && (
                <p className="auth-note">
                  <button type="button" className="contact-account-link" disabled={busy} onClick={resend}>Resend verification email</button>
                </p>
              )}
              <button type="submit" className="contact-submit" disabled={busy}>
                {login ? "Log in" : "Sign up"}
              </button>
            </form>
            <p className="auth-note auth-switch">
              {login ? "New to Halo Lab? " : "Already have an account? "}
              <a href={`${login ? "/signup" : "/login"}${search}`}>{login ? "Sign up" : "Log in"}</a>
            </p>
            <p className="auth-note">
              <a href="/contacts">← Back to contact form</a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
