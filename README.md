<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/4908e600-7faa-4e92-a9a4-5231f823c01f

## Run Locally

Use Node.js 22.13 or newer. Forms and accounts use **hosted Supabase Postgres**; there is no database server or viewer to install.

1. Install dependencies with `npm install` or `bun install --frozen-lockfile`.
2. Create or open a project in the [Supabase Dashboard](https://supabase.com/dashboard). Click **Connect → Session pooler**, select **URI**, and copy the connection string. Replace `[YOUR-DATABASE-PASSWORD]` with the URL-encoded database password you chose for the project.
3. In `backend/.env.local`, set `SUPABASE_DATABASE_URL` to that URI (see `backend/.env.example`). Keep it server-side; this value contains the database password.
4. Run `npm run dev` and open **http://localhost:3000/contacts**. This starts Vite and the Express API together. The backend creates the `halolab` schema, tables and views in your project automatically. Restart the backend after changing the URI.

If Vite is already running separately, `npm run dev:api` starts just the backend.

## Backend

The Express router in `backend/api.ts` handles the form and account endpoints. The forms accept JSON and return `ok: true` after a successful write. Visitors do not need an API key or a mail client.

| Endpoint | Form fields |
| --- | --- |
| `POST /api/contact` | `firstName`, `lastName`, `email`, `project`, `budget` (one of the contact form’s options), optional `phone` |
| `POST /api/newsletter` | `email` |
| `POST /api/referrals` | `referrerName`, `referrerEmail`, `friendName`, `friendEmail` |

Contact and referral requests accept an optional `Idempotency-Key` header. Retrying the same request with the same key saves it once. Newsletter subscriptions are unique by normalized email address.

The server writes to the project selected by `SUPABASE_DATABASE_URL`. A missing or unavailable connection returns an error to the form so the visitor can retry. The schema is in `backend/schema.sql`; tables use row-level security and are accessed through the Express API.

### Contact emails

Every new contact inquiry queues **two emails**: one receipt to the **Company email** entered on the form, and one copy to the site owner. Both include the submitted name, email, phone, budget, project details and submission time. Guest and signed-in inquiries work the same way. No OTP or email-ownership verification is performed.

The owner copy goes to `babarhasasan200@gmail.com` by default. Set `CONTACT_NOTIFICATION_EMAIL` in `backend/.env.local` (or the production environment) to send it somewhere else.

1. For a Gmail sender, turn on **2-Step Verification** and create a [Google App Password](https://myaccount.google.com/apppasswords).
2. In `backend/.env.local`, set `SMTP_USER` to that Gmail address and `SMTP_PASS` to the 16-character app password without spaces. Restart `npm run dev`. In production, set the same values in the Node host’s environment and restart the server.
3. Submit a contact inquiry. In **Supabase → Table Editor → halolab → contact_inquiries**, `confirmation_status` and `owner_notification_status` show `queued`, `sent` (the mail server accepted it), or `rejected` (the recipient was refused).

For another SMTP provider, also set `SMTP_HOST`, `SMTP_PORT` (465 for implicit TLS; 587 for STARTTLS), and `SMTP_FROM` to an authorized sender address. The backend retries queued emails after a temporary failure or restart. Previously saved or imported inquiries do not trigger emails.

### Practice with contact form accounts

1. Open [the contact form](http://localhost:3000/contacts), expand **Log in or create an account**, and choose **Create an account**. Registration logs you in.
2. Send an inquiry. The server links it to your signed-in account, even if you enter a different company email on the form. Guests can also submit.
3. Select **Log out**, then log back in and open **Recent login activity**. You’ll see login and logout times for your last five sessions, in your local time. A dash means no logout was recorded.

`halolab.users` stores normalized emails and salted scrypt password hashes. `halolab.login_sessions` stores one row per login. An HTTP-only cookie identifies the session for up to seven days; logging out invalidates it immediately.

### Where to see saved data

Open **Supabase Dashboard → your project → Table Editor** and select **halolab** in the schema dropdown:

| Open | What you’ll see |
| --- | --- |
| `contact_inquiries` | One row per contact form, with name, company email, phone, project, budget, date and account email (blank for guests) |
| `login_activity` | Account email, login time, logout time and session expiry |
| `submissions` | Contact and referral submissions, including their original form data |
| `newsletter_subscribers` | Newsletter emails and signup times |

If you have records from the previous SQLite version, run `npm run db:import` once after connecting Supabase. It reads `~/.halolab/submissions.sqlite` (or `HALOLAB_DB_PATH`), preserves timestamps and account links, and leaves the original file untouched. Re-running a completed import skips it. Imported accounts can log in with their existing passwords.

## Production

Run `npm run build`, then `npm start`. The build writes the Express server to `build/server.mjs` and the Vite site to `dist/`. Express serves the site and `/api` on port `3000` (override with `PORT`). `npm run preview` serves the same build on port `4173`.

Set `SUPABASE_DATABASE_URL` in the Node host’s environment. Supabase persists the records across application redeployments. Serve the site over HTTPS in production; the production session cookie uses `Secure`.
