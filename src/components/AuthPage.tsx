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

async function post(path: string, body: Record<string, string>) {
  const response = await fetch(`/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  return { response, result };
}

export default function AuthPage({ mode }: { mode: Mode }) {
  const login = mode === "login";
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // Set while we're waiting for the emailed code.
  const [pendingEmail, setPendingEmail] = useState("");
  const inFlight = useRef(false);
  const search = window.location.search;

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

  async function run(task: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await task();
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const address = String(fields.get("email"));
    void run(async () => {
      setNotice("");
      const { response, result } = await post(mode, { email: address, password: String(fields.get("password")) });
      if (response.ok && result?.ok === true) {
        if (result.verify) {
          setPendingEmail(result.email);
          setNotice(result.message);
        } else {
          window.location.assign(destination());
        }
        return;
      }
      setError(result?.error ?? "Something went wrong. Please try again.");
      // Correct password but the email was never verified: send a fresh code and ask for it.
      if (response.status === 403) {
        const resent = await post("resend", { email: address });
        if (resent.response.ok) {
          setPendingEmail(address);
          setNotice(resent.result?.message ?? "");
          setError("");
        }
      }
    });
  }

  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code"));
    void run(async () => {
      const { response, result } = await post("verify", { email: pendingEmail, code });
      if (response.ok && result?.ok === true) {
        window.location.assign(destination());
        return;
      }
      setError(result?.error ?? "Couldn’t verify the code. Please try again.");
    });
  }

  function resend() {
    void run(async () => {
      const { response, result } = await post("resend", { email: pendingEmail });
      if (response.ok && result?.ok === true) setNotice("We sent you a new code.");
      else setError(result?.error ?? "Couldn’t send the code. Please try again.");
    });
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
            {pendingEmail ? (
              <>
                <h1>Check your email</h1>
                <form aria-label="Verify email" onSubmit={submitCode}>
                  {notice && <p className="auth-success" role="status">{notice}</p>}
                  <p className="auth-note">Code sent to <strong>{pendingEmail}</strong></p>
                  <fieldset className="contact-fields auth-fields" disabled={busy}>
                    <div className="contact-line">
                      <input
                        id="auth-code"
                        name="code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        required
                        maxLength={6}
                        pattern="[0-9]{6}"
                        placeholder=" "
                      />
                      <label htmlFor="auth-code">6-digit code</label>
                    </div>
                  </fieldset>
                  {error && <p className="contact-account-error" role="alert">{error}</p>}
                  <button type="submit" className="contact-submit" disabled={busy}>Verify and continue</button>
                </form>
                <p className="auth-note auth-switch">
                  Didn’t get it?{" "}
                  <button type="button" className="contact-account-link" disabled={busy} onClick={resend}>Resend code</button>
                  {" · "}
                  <button
                    type="button"
                    className="contact-account-link"
                    disabled={busy}
                    onClick={() => { setPendingEmail(""); setNotice(""); setError(""); }}
                  >
                    Use a different email
                  </button>
                </p>
              </>
            ) : (
              <>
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
                  {error && <p className="contact-account-error" role="alert">{error}</p>}
                  <button type="submit" className="contact-submit" disabled={busy}>
                    {login ? "Log in" : "Sign up"}
                  </button>
                </form>
                <p className="auth-note auth-switch">
                  {login ? "New to Halo Lab? " : "Already have an account? "}
                  <a href={`${login ? "/signup" : "/login"}${search}`}>{login ? "Sign up" : "Log in"}</a>
                </p>
              </>
            )}
            <p className="auth-note">
              <a href="/contacts">← Back to contact form</a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
