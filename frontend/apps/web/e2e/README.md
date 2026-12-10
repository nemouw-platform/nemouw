# End-to-end tests

Playwright drives a production build of the web app against the **real local
backend**: sign-up, verify, password, onboarding, login, redirects, auto-login
and password reset.

## Prerequisites

1. Backend running on `http://localhost:8080` (`docker compose up -d` from the
   repo root) with these in `backend/.env`:
   - `MAIL_DELIVERY=file`: emails become `.eml` files in `backend/target/dev-mails`,
     which the reset test reads
   - `DEV_FIXED_OTP=000000`: every sign-up code is `000000`
   - `ALLOW_LOCALHOST_ORIGINS=true`
2. Reference data (one country, two specialties, two syndicates and common
   conditions) and the speech therapists' syndicate owner, `owner@syndicate.example`
   (the syndicate tests set its password through "Forgot password" on their first run),
   and an admin for the admin app, `admin@nemouw.example` (pending: set its password
   through "Forgot password" on the admin app's login page).
   `docker compose up` loads it through the `seed` service; to load it by hand:
   ```bash
   docker exec -i nemouw-db-1 psql -U postgres -d nemouw < apps/web/e2e/fixtures/dev-seed.sql
   ```
   Safe to run again. Without it the onboarding tests are skipped.
3. A browser: `pnpm --filter web exec playwright install chromium`, or reuse an
   installed one with `PLAYWRIGHT_CHANNEL=msedge` (or `chrome`).

## Run

From `frontend/`:

```bash
pnpm --filter web test:e2e                              # builds, starts :3100, runs
PLAYWRIGHT_CHANNEL=msedge pnpm --filter web test:e2e    # with installed Edge
pnpm --filter web test:e2e --ui                         # interactive
```

An app already running on `E2E_PORT` (default 3100) is reused instead of
rebuilt. Other settings: `E2E_OTP` (default `000000`), `E2E_MAIL_DIR`,
`E2E_BASE_URL`.

Each test signs up fresh `e2e-…@example.com` accounts, so runs never collide.
The tests run one at a time: the backend rate-limits per IP and per address.

The backend also limits code emails (sign-up, resend, forgot password) to 10
per IP every 10 minutes (`app.rate-limit.code-send.*`), and the suite signs up
more accounts than that. Run it a few specs at a time, or raise the limit for
the run (`APP_RATELIMIT_CODESEND_REQUESTS=1000` in the backend's environment).

What this suite shares with the admin app's (the Playwright setup, logging
in, calling the API, reading emails) lives in `packages/e2e`
(`@workspace/e2e/*`); `e2e/support` keeps what only the web app needs.
