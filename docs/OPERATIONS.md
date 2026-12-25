# Running GuruMitra live

## Setup on Vercel

| Variable | Needed for | Notes |
|---|---|---|
| `DATABASE_URL` or `GURUMITRA_DATABASE_DATABASE_URL` | Everything | Set by the Neon integration |
| `BETTER_AUTH_SECRET` | Sign-in | 32 or more random characters. Changing it signs everyone out |
| `GOOGLE_GENERATIVE_AI_API_KEY` | AI features | Use a paid-tier key with real students, because Google may use free-tier content to improve its products |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Continue with Google | Redirect address: `https://<site>/api/auth/callback/google` |
| `RESEND_API_KEY`, `EMAIL_FROM` | Password reset and email checks | Without them the reset page says that it is unavailable |

Redeploy after changing any of these. `.env.example` lists the optional ones.

## Deploying

A production build applies database migrations, then builds. If a migration fails, the build fails and the old version stays live. Preview builds
skip migrations, because they share the live database. Write migrations that the previous version can live with, so rolling back in Vercel is always safe.

## When something is wrong

- `/api/health` answers 200 when the site and its database work.
- Each API request writes one line of JSON with an ID, path, status, time taken and user ID. Request contents are never logged.
- AI failures are logged as `{"ai": ...}` with the status Google returned. 429 means its quota is used up. 404 means a model was retired: set
  `AI_TEXT_MODEL` and redeploy.
- Costs are capped by `AI_REQUESTS_PER_USER_PER_DAY` (40) and `AI_REQUESTS_PER_DAY` (1,000).
- An admin can suspend an account at `/admin`. This ends its sessions at once.

## Backups

Neon keeps a short restore history, whose length depends on the plan. Before a risky migration, create a branch of the database in Neon.
