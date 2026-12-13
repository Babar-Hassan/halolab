import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, type ContactAccount } from "../data/contactAccount";
import { EMAIL_PATTERN } from "../data/contactContent";
import ContactForm from "./ContactForm";

type AccountAction = "session" | "register" | "login" | "logout";

function localTime(timestamp: number) {
  const date = new Date(timestamp * 1000);
  return <time dateTime={date.toISOString()}>{date.toLocaleString()}</time>;
}

export default function ContactCard() {
  const [account, setAccount] = useState<ContactAccount | null>();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const updateAccount = useCallback(async (action: AccountAction, credentials?: { email: string; password: string }) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/${action}`, action === "session" ? { cache: "no-store" } : {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials ?? {}),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        setError(result?.error ?? "Couldn’t load your account. Please try again.");
        return;
      }
      setAccount(result.account);
      if (action !== "session") setMode("login");
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const refresh = () => { void updateAccount("session"); };
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [updateAccount]);

  function submitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void updateAccount(mode, { email: String(fields.get("email")), password: String(fields.get("password")) });
  }

  return (
    <div className="contact-card">
      <section className="contact-account" aria-label="Your account" aria-busy={busy}>
        {account ? (
          <>
            <div className="contact-account-row">
              <p role="status">Logged in as <strong>{account.email}</strong></p>
              <button type="button" className="contact-account-link" disabled={busy} onClick={() => updateAccount("logout")}>
                Log out
              </button>
            </div>
            <details>
              <summary>Recent login activity</summary>
              <table>
                <caption className="sr-only">Your last five sessions, in local time. A dash means no logout was recorded.</caption>
                <thead><tr><th scope="col">Logged in</th><th scope="col">Logged out</th></tr></thead>
                <tbody>
                  {account.activity.map(({ id, loggedInAt, loggedOutAt }) => (
                    <tr key={id}>
                      <td>{localTime(loggedInAt)}</td>
                      <td>{loggedOutAt === null ? "—" : localTime(loggedOutAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        ) : (
          <details key="guest">
            <summary>{busy && account === undefined ? "Checking your account…" : "Log in or create an account"}</summary>
            <p>Log in to link your inquiry to your account, or send your message as a guest.</p>
            <form method="post" action={`/api/auth/${mode}`} aria-label={mode === "login" ? "Log in" : "Create account"} onSubmit={submitCredentials}>
              <fieldset className="contact-fields" disabled={busy}>
                <div className="contact-line">
                  <input
                    id="account-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    maxLength={256}
                    pattern={EMAIL_PATTERN.source}
                    placeholder=" "
                  />
                  <label htmlFor="account-email">Account email</label>
                </div>
                <div className="contact-line">
                  <input
                    key={mode}
                    id="account-password"
                    name="password"
                    type="password"
                    required
                    placeholder=" "
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={mode === "register" ? MIN_PASSWORD_LENGTH : undefined}
                    maxLength={MAX_PASSWORD_LENGTH}
                    aria-describedby={mode === "register" ? "password-hint" : undefined}
                  />
                  <label htmlFor="account-password">Password</label>
                </div>
              </fieldset>
              {mode === "register" && <p id="password-hint">Use {MIN_PASSWORD_LENGTH}–{MAX_PASSWORD_LENGTH} characters for your password.</p>}
              <div className="contact-account-actions">
                <button type="submit" className="contact-submit" disabled={busy}>
                  {mode === "login" ? "Log in" : "Create account"}
                </button>
                <button
                  type="button"
                  className="contact-account-link"
                  disabled={busy}
                  onClick={() => {
                    setMode(mode === "login" ? "register" : "login");
                    setError("");
                  }}
                >
                  {mode === "login" ? "Create an account" : "Back to log in"}
                </button>
              </div>
            </form>
          </details>
        )}
        {error && (
          <p className="contact-account-error" role="alert">
            {error}{" "}
            <button type="button" className="contact-account-link" disabled={busy} onClick={() => updateAccount("session")}>
              Refresh account
            </button>
          </p>
        )}
      </section>
      <ContactForm accountEmail={account?.email ?? ""} accountPending={busy} onSessionChanged={() => updateAccount("session")} />
    </div>
  );
}
