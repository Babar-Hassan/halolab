<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/4908e600-7faa-4e92-a9a4-5231f823c01f

## Run Locally

Use Node.js 22.13 or newer (the backend uses Node’s built-in SQLite driver).

1. Install dependencies with `npm install` or `bun install --frozen-lockfile`.
2. Run `npm run dev` and open **http://localhost:3000**. This starts Vite and the Next.js API together. Vite forwards `/api` requests to the backend on `127.0.0.1:3001`.

If Vite is already running separately, `npm run dev:api` starts just the backend.

## Backend

The Next.js API routes in `backend/pages/api/` accept JSON and return `{"ok":true}` after a successful write. The forms do not require an API key or a mail client.

| Endpoint | Form fields |
| --- | --- |
| `POST /api/contact` | `firstName`, `lastName`, `email`, `project`, `budget` (one of the contact form’s options), optional `phone` |
| `POST /api/newsletter` | `email` |
| `POST /api/referrals` | `referrerName`, `referrerEmail`, `friendName`, `friendEmail` |

Contact and referral requests accept an optional `Idempotency-Key` header. Retrying the same request with the same key saves it once. Newsletter subscriptions are unique by normalized email address.

Submissions are stored in `~/.halolab/submissions.sqlite` under the server user’s home directory. The `submissions` table contains the form kind, validated JSON payload and timestamp; `newsletter_subscribers` contains addresses and signup times. To use another location, set `HALOLAB_DB_PATH` in the server environment or `backend/.env.local`. The backend records submissions locally; sending email or awarding referral credit requires a separate integration.

## Production

Run `npm run build`, then `npm start`. The Node server serves the built pages and Next.js API from the same origin on port `3000` (override with `PORT`). `npm run preview` serves the same build on port `4173`.

Deploy on a Node host with a persistent, writable disk. Set `HALOLAB_DB_PATH` to a file on that disk, outside any public directory, so records survive redeployments.
