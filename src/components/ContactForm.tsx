import { FormEvent, useEffect, useRef, useState } from "react";
import intlTelInput from "intl-tel-input";
import phoneUtils from "intl-tel-input/build/js/utils.js?url";
import "intl-tel-input/build/css/intlTelInput.css";
import { CONTACT_BUDGETS, EMAIL_PATTERN } from "../data/contactContent";
import { useFormSubmission } from "../useFormSubmission";

const nameAndEmailFields = [
  { name: "firstName", label: "First name", autoComplete: "given-name", type: "text" },
  { name: "lastName", label: "Last name", autoComplete: "family-name", type: "text" },
  { name: "email", label: "Company email", autoComplete: "email", type: "email" },
];

const messages: Record<string, string> = {
  firstName: "Please, enter your first name",
  lastName: "Please, enter your last name",
  email: "Please, enter a valid email",
  project: "Please, tell us about your project",
  budget: "Please, specify your budget",
};

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

type ContactFormProps = { accountEmail: string; accountPending: boolean; onSessionChanged: () => void };

export default function ContactForm({ accountEmail, accountPending, onSessionChanged }: ContactFormProps) {
  const phone = useRef<HTMLInputElement>(null);
  const dialPicker = useRef<ReturnType<typeof intlTelInput> | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const confirmationTitle = useRef<HTMLHeadingElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const inquiry = useFormSubmission("/api/contact", onSessionChanged);
  const service = new URLSearchParams(window.location.search).get("service");

  useEffect(() => {
    if (!phone.current) return;
    const picker = intlTelInput(phone.current, {
      initialCountry: "us",
      showSelectedDialCode: true,
      useFullscreenPopup: false,
      autoPlaceholder: "off",
      strictMode: true,
      utilsScript: phoneUtils,
      i18n: { searchPlaceholder: "Type country name" },
    });
    dialPicker.current = picker;
    return () => {
      picker.destroy();
    };
  }, []);

  useEffect(() => {
    if (inquiry.submitted) confirmationTitle.current?.focus();
  }, [inquiry.submitted]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (accountPending) return;
    const fields = Array.from(event.currentTarget.querySelectorAll<Field>("[required]"));
    const invalid = fields.filter((field) => !field.value.trim() || !field.validity.valid);
    setErrors(invalid.map((field) => field.name));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const data = new FormData(event.currentTarget);
    const number = phone.current?.value.trim() ?? "";
    const picker = dialPicker.current;
    const dialCode = picker?.getSelectedCountryData().dialCode;
    const fallback = dialCode ? `+${dialCode} ${number}` : number;
    await inquiry.submit({
      firstName: String(data.get("firstName")),
      lastName: String(data.get("lastName")),
      email: String(data.get("email")),
      phone: number ? picker?.getNumber() || fallback : "",
      project: String(data.get("project")),
      budget: String(data.get("budget")),
      expectedAccountEmail: accountEmail,
    });
  }

  function validation(name: string) {
    return errors.includes(name)
      ? ({ "aria-invalid": true, "aria-describedby": `${name}-error` } as const)
      : {};
  }

  function errorMessage(name: string) {
    return (
      errors.includes(name) && (
        <span className="contact-error" id={`${name}-error`}>
          {messages[name]}
        </span>
      )
    );
  }

  return (
    <>
      <form
        ref={form}
        hidden={inquiry.submitted}
        aria-busy={inquiry.sending}
        onSubmit={submit}
        noValidate
        className="contact-form"
        onInput={(event) => {
          const field = event.target as Field;
          if (inquiry.error) inquiry.reset();
          if (errors.includes(field.name) && field.value.trim() && field.validity.valid) {
            setErrors((previous) => previous.filter((name) => name !== field.name));
          }
        }}
      >
        <h1>Let’s build something new</h1>
        <fieldset className="contact-fields" disabled={inquiry.sending}>
          {nameAndEmailFields.map(({ name, label, autoComplete, type }) => (
            <div key={name} className="contact-line">
              <input
                id={name}
                name={name}
                type={type}
                autoComplete={autoComplete}
                defaultValue={name === "email" ? accountEmail : undefined}
                required
                maxLength={256}
                pattern={type === "email" ? EMAIL_PATTERN.source : undefined}
                placeholder=" "
                {...validation(name)}
              />
              <label htmlFor={name}>
                {label} <span aria-hidden="true">*</span>
              </label>
              {errorMessage(name)}
            </div>
          ))}
          <div className="contact-phone">
            <label htmlFor="phone" className="sr-only">
              Phone
            </label>
            <input ref={phone} id="phone" name="phone" type="tel" autoComplete="tel" maxLength={64} />
          </div>
          <div className="contact-project">
            <label htmlFor="project">
              About project <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="project"
              name="project"
              required
              maxLength={5000}
              {...validation("project")}
              defaultValue={service ? `I’m interested in ${service}.` : ""}
              placeholder="What are you working on, and how can we help? A few sentences are enough."
            />
            {errorMessage("project")}
          </div>
          <div className="contact-line contact-budget">
            <select id="budget" name="budget" required defaultValue="" {...validation("budget")}>
              <option value="" disabled hidden></option>
              {CONTACT_BUDGETS.map((budget) => (
                <option key={budget}>{budget}</option>
              ))}
            </select>
            <label htmlFor="budget">
              What is your budget? <span aria-hidden="true">*</span>
            </label>
            {errorMessage("budget")}
          </div>
        </fieldset>
        {inquiry.error && <p role="alert" className="text-sm text-[#bc3024]">{inquiry.error}</p>}
        <div className="contact-submit-row">
          <button className="contact-submit" type="submit" disabled={inquiry.sending || accountPending}>
            {inquiry.sending ? "Sending…" : "Send a message"}
          </button>
          <p>
            By submitting this form, I agree to the{" "}
            <a
              href="/cookie-policy#halo-lab-privacy-policy"
              target="_blank"
              rel="noreferrer"
            >
              Privacy Policy
            </a>{" "}
            and consent to phone or SMS follow-up regarding my inquiry.
          </p>
        </div>
      </form>
      {inquiry.submitted && (
        <div className="contact-confirmation">
          <img src="/images/contact-us-anim.gif" alt="" width="128" height="128" />
          <h1 ref={confirmationTitle} tabIndex={-1}>
            Thank you for your inquiry
          </h1>
          <p>Your project details have been received.</p>
          {inquiry.message && <p>{inquiry.message}</p>}
          <button
            type="button"
            onClick={() => {
              form.current?.reset();
              dialPicker.current?.setNumber("");
              inquiry.reset();
              requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
            }}
          >
            Send another message
          </button>
        </div>
      )}
    </>
  );
}
