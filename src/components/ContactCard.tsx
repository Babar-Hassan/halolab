import { useCallback, useEffect, useRef, useState } from "react";
import type { ContactAccount } from "../data/contactAccount";
import ContactForm from "./ContactForm";

type AccountAction = "session" | "logout";

function localTime(timestamp: number) {
  const date = new Date(timestamp * 1000);
  return <time dateTime={date.toISOString()}>{date.toLocaleString()}</time>;
}

export default function ContactCard() {
  const [account, setAccount] = useState<ContactAccount | null>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const updateAccount = useCallback(async (action: AccountAction) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/${action}`, action === "session" ? { cache: "no-store" } : {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        setError(result?.error ?? "Couldn’t load your account. Please try again.");
        return;
      }
      setAccount(result.account);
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
          <div className="contact-account-guest">
            <p>{busy && account === undefined ? "Checking your account…" : "Log in to link your inquiry to your account, or send your message as a guest."}</p>
            <div className="contact-account-buttons">
              <a href="/login?next=/contacts">Log in</a>
              <a href="/signup?next=/contacts">Sign up</a>
            </div>
          </div>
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
