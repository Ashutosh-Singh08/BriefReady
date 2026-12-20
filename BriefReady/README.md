# BriefReady

A single Next.js 15 (App Router) project containing the TypeScript frontend and backend. Tailwind CSS handles utilities, with component styles for the simulated sites. Node.js 22 recommended.

## Run

```sh
cd BriefReady
npm ci
npm run dev
```

Open http://localhost:3000. To check the build, stop the dev server, then run `npm test`, `npm run build` and `npm start`.

No credentials are required. For additional model extraction, copy `.env.example` to `.env.local`, add `OPENAI_API_KEY`, optionally change `OPENAI_MODEL`, and restart. Only the server should have access to this key. When enabled, clicking Analyze sends the brief and local findings to OpenAI. Use sample content for a public demo.

## Readiness, PDF and Google Forms

1. Paste a client's WhatsApp message or email into **Client brief**, then select **Analyze brief**. Select a requirement to inspect its exact source or add your own answer. The readiness percentage is resolved decisions divided by all detected decisions; it is not client approval.
2. **Create Google Form** in the project header or **Review Google Form** in the report opens a draft of follow-ups for unresolved fields. Edit the title, prompts, optional/required flags and choices, or add/remove questions. Preview the exact content, then explicitly confirm. Nothing is sent to the client automatically.
3. **Download PDF** generates a report in the browser, with the project summary, score, evidence and current follow-ups. The complete original message and example prices are not included. Roboto fonts are bundled under `public/Roboto-LICENSE.txt`.

### Two ways to create a real Google Form

- **No Cloud setup**: after preview, select **Confirm & prepare script**. Copy the script into a new [Apps Script](https://script.new) project, save, run `createBriefReadyForm` once and approve Google's permissions. The log prints the Google Form edit URL and respondent link. Running it again makes a separate form.
- **Direct creation**: enable the Google Forms API in a Google Cloud project, configure OAuth consent (add test users if in testing), and create a **Web application** OAuth client with the exact JavaScript origin, e.g. `http://localhost:3000` for development and the deployed HTTPS origin for production. Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in `.env.local` before starting or rebuilding. This is a public client ID, not a secret. The browser uses Google Identity Services and the `drive.file` scope. Only after **Confirm & create Google Form** and authorization does it create an unpublished form, add the approved questions, and publish it in the developer's Drive. The token stays in memory. If the popup is blocked, allow popups or use Apps Script.

Check responder access in Google Forms before sharing. Google Forms collects responses directly; enter confirmed answers into the report manually. The separate BriefReady Alignment link still supports in-app replies. Editing a draft doesn't modify an already published Google Form.

## Optional scope demo

1. Open the preloaded bakery brief. Select **Review findings**, expand a requirement, and inspect the highlighted quote. Alternatively, paste your own brief or select a template.
2. Switch between **Basic**, **Standard** and **Advanced**. Try ordering a croissant on Standard and choosing home delivery on Advanced. **View scope** compares the proposed features. Prices and durations are illustrative USD ranges, not quotes.
3. In **Alignment**, select your own answers. Choosing a style also changes the look of the simulator.
4. **Alignment → Share → Client view** opens a separate review. Choose a different tier and answer the questions. Submit, then return to the workspace to see differences. Client answers are checked on focus and every 12 seconds for the active project.
5. **Pre-mortem** highlights risks, including scope gaps, budget and schedule conflicts. Use the client's answers in Alignment, check readiness, and export Markdown.

## How it works

- `app/page.tsx` and `components/` — workspace, prototype interactions, comparison and export. Projects autosave to the current browser's local storage. **Projects → New project** starts a blank brief.
- `app/api/analyze/route.ts` and `lib/analyze.ts` — local multinomial Naive Bayes intent classifier trained on a small bundled vocabulary, regex requirements and `chrono-node` date extraction. An optional API call extracts additional findings. Zod validates structured data; non-missing quotes must exist verbatim in the input. Exact matches validate the text, not its meaning. The local analyzer is English-focused and can miss or misclassify details. Review before use.
- `lib/model.ts` — reusable scope definitions and risk rules. Nine template families power the prototypes. No arbitrary code is generated or run. Prototype actions are simulated, with no real orders, invites, or payments. Demo photography is sourced from Unsplash and served locally. The bakery hero combines [croissants](https://images.unsplash.com/photo-1623334044303-241021148842) and [crumbs](https://images.unsplash.com/photo-1597733153203-a54d0fbc47de).
- `app/api/review/route.ts` and `app/review/[id]/page.tsx` — creates a review snapshot on sharing, reads it by unguessable ID and records the latest response. The raw message and private choices stay out of that snapshot. The project name, preview brand, category, questions and client answers are visible to anyone with the link. Changing and reanalyzing the original brief resets the active link and answers; old links remain separate snapshots.

The workspace and client review feature a silent, 24-second motion-graphics demo (`public/briefready-demo.mp4`). It uses a fictional brief and shows the direct Google Forms flow. `components/ProductDemo.tsx` loads the video only when opened. The cover artwork (`public/demo-*.webp`), film and Newsreader and Inter fonts are served locally.

## Deploy to Vercel + Render

Vercel runs both the Next.js pages and `/api` functions. Render hosts **Postgres** for shared reviews and client replies. No Render web service, separate backend URL or CORS configuration is needed.

1. In [Render](https://dashboard.render.com/), select **New → Postgres**. Name it `briefready` and choose a region near your Vercel functions (e.g. Virginia for `iad1`). [Free databases expire after 30 days](https://render.com/docs/free#30-day-limit); choose a paid plan for longer retention. Wait until available. Under **Connect**, copy the **External Database URL** (not the internal URL or `psql` command). Treat this as a password. If you use an IP allowlist, it must permit your Vercel functions' outbound addresses.
2. From the repository root, using Node 22, run these commands one at a time. No Git remote is needed:

   ```sh
   cd BriefReady
   npx vercel@latest login
   npx vercel@latest link
   npx vercel@latest env add DATABASE_URL --environment production --sensitive
   npx vercel@latest --prod
   ```

   In **link**, select your account, create a project named `briefready`, keep `./` as the directory and accept the Next.js defaults. Paste the URL **only** at the environment variable value prompt. Never use a `NEXT_PUBLIC_` prefix for it. Use the production domain printed by the last command, not a temporary deployment URL. Repeat the last command after any configuration change.

   **Git alternative:** Push the repository to GitHub, [import it on Vercel](https://vercel.com/new), set **Root Directory** to `BriefReady` (or `./` if `package.json` is at the repository root) and select **Next.js**. Add `DATABASE_URL` in **Production** before deploying. Use a separate database if you want reviews in Preview deployments. Don't share production credentials with untrusted branches.
3. Verify on the production domain: analyze a sample brief, play **Watch demo**, then **Alignment → Share**. Open the link in a private window without logging into Vercel, submit feedback and refocus the original workspace. Confirm the answers appear. After another deployment the same link should still show the submitted reply. If sign-in is required, check Vercel Deployment Protection for the production domain.

The first review request creates `briefready_reviews` automatically. The database user needs permission to create tables. Connections to Render use verified TLS. If sharing returns HTTP 503, check the Vercel function log, production `DATABASE_URL`, external access settings and database status, then redeploy if the variable changed. No database credentials are needed to build. Without `DATABASE_URL`, local development uses `.data/`; Vercel returns 503 for sharing instead of saving to temporary files. Run `npm test` with `TEST_DATABASE_URL` set to a **disposable local Postgres** database to include the persistence test.

No other variables are required. Leave `OPENAI_API_KEY` unset for a public demo unless you have usage controls in place. To enable direct Google Forms creation, add the exact production origin (e.g. `https://your-project.vercel.app`) to Google OAuth's **Authorized JavaScript origins**, set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in Vercel and redeploy. Otherwise use Apps Script.

## Demo boundaries

Use sample data only. Anyone with a review link can view the snapshot and change the reply. Projects live in the current browser and origin; deploying does not migrate local projects or `.data/` files. Clearing browser data or deleting a project does not delete a shared review. To revoke a link, remove its row by UUID from `briefready_reviews` (or its local `.data/<id>.json` file). Before accepting confidential client data, add authentication, response permissions, retention/deletion controls and rate limits.
