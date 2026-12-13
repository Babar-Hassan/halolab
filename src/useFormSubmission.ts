import { useRef, useState } from "react";

export function useFormSubmission(endpoint: "/api/contact" | "/api/newsletter" | "/api/referrals", onUnauthorized?: () => void) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const busy = useRef(false);
  const attempt = useRef<{ body: string; key: string } | null>(null);

  async function submit(fields: Record<string, string>) {
    if (busy.current) return false;
    busy.current = true;
    setStatus("sending");
    setError("");
    try {
      const body = JSON.stringify(fields);
      // Reuse the key if the server saved the form but its reply never reached us.
      if (attempt.current?.body !== body) {
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        attempt.current = { body, key: Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("") };
      }
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        if (response.status === 401) onUnauthorized?.();
        setError(typeof result?.error === "string" ? result.error : "We couldn’t save your submission. Please try again.");
        setStatus("error");
        return false;
      }
      attempt.current = null;
      setMessage(typeof result.message === "string" ? result.message : "");
      setStatus("success");
      return true;
    } catch {
      setError("Couldn’t reach the server. Please try again.");
      setStatus("error");
      return false;
    } finally {
      busy.current = false;
    }
  }

  function reset() {
    if (busy.current) return;
    setError("");
    setMessage("");
    setStatus("idle");
  }

  return { submit, reset, error, message, sending: status === "sending", submitted: status === "success" };
}
