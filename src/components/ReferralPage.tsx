import type { FormEvent } from "react";
import { EMAIL_PATTERN } from "../data/contactContent";
import { useFormSubmission } from "../useFormSubmission";
import DestinationLayout from "./DestinationLayout";

const steps = [
  ["Join program requirements", "Participate if you have an ongoing contract with Halo Lab or have been invited by one of its clients."],
  ["Complete referral form", "Submit the “Refer a friend” form with your details and those of the friend you’re referring."],
  ["Earn $500 deposit bonus", "When Halo Lab signs a contract of at least one month with your friend, you each receive $500 in your Halo Lab deposit account."],
  ["Use your bonus for services", "Apply the deposit toward development, design, or marketing services."],
];

const fields = [
  { name: "referrerName", label: "Your name", type: "text", autoComplete: "section-referrer name" },
  { name: "referrerEmail", label: "Your email", type: "email", autoComplete: "section-referrer email" },
  { name: "friendName", label: "Friend’s name", type: "text", autoComplete: "section-friend name" },
  { name: "friendEmail", label: "Friend’s email", type: "email", autoComplete: "section-friend email" },
];

export default function ReferralPage() {
  const referral = useFormSubmission("/api/referrals");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const details = Object.fromEntries(fields.map(({ name }) => [name, String(data.get(name))]));
    if (await referral.submit(details)) form.reset();
  }

  return (
    <DestinationLayout title="Referral program">
      <section className="halo-container studio-content">
        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-8 rounded-3xl bg-[#3827c7] p-8 sm:p-12">
            <h1 className="studio-heading">Halo Lab referral program</h1>
            <img src="/images/navigation/service-hero_referral.avif" width="300" height="300" alt="" className="w-48 self-center sm:w-64" />
            <p className="text-lg uppercase"><strong className="mr-3 text-4xl text-[#fdc448]">$500</strong> Bonus for both you &amp; your friend</p>
          </div>
          <div className="flex flex-col items-start justify-center gap-6 rounded-3xl bg-white p-8 text-[#02021e] sm:p-12">
            <h2 className="text-4xl font-medium">Refer a friend</h2>
            <p className="max-w-md text-lg">Introduce a friend to Halo Lab. When their project begins, both of you can put a $500 deposit toward your next project.</p>
            <form id="wf-form-Referral" className="w-full space-y-5" onSubmit={submit} onChange={referral.reset} aria-busy={referral.sending}>
              <fieldset disabled={referral.sending} className="grid gap-4 sm:grid-cols-2">
                {fields.map(({ name, label, type, autoComplete }) => (
                  <label key={name} className="grid gap-1 text-sm font-medium">
                    {label}
                    <input name={name} type={type} required maxLength={256} autoComplete={autoComplete}
                      pattern={type === "email" ? EMAIL_PATTERN.source : undefined}
                      className="min-w-0 rounded-lg border border-[#02021e]/30 px-3 py-2 text-base" />
                  </label>
                ))}
              </fieldset>
              {referral.error && <p role="alert" className="text-sm text-[#bc3024]">{referral.error}</p>}
              {referral.submitted && <p role="status">Thank you. Your referral has been received.</p>}
              <button type="submit" disabled={referral.sending} className="destination-button">
                {referral.sending ? "Submitting…" : "Submit referral"}
              </button>
            </form>
          </div>
        </div>
        <h2 className="mt-16 mb-8 text-3xl font-medium">How does it work?</h2>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, copy], index) => (
            <li key={title} className="border-t border-white/30 pt-4">
              <span className="font-serif-italic text-xl text-[#fdc448]">0{index + 1}</span>
              <h3 className="my-3 text-xl font-medium">{title}</h3><p className="text-white/75">{copy}</p>
            </li>
          ))}
        </ol>
      </section>
    </DestinationLayout>
  );
}
