# End-to-end tests (admin)

Playwright drives a production build of the admin app against the **real
local backend**: signing in, the specialists list and review, and syndicates
(the list, setting one up with its owner, its details and staff).

## Prerequisites

The same as the web app's suite (`apps/web/e2e/README.md`): the backend on
`http://localhost:8080` with `MAIL_DELIVERY=file` and
`ALLOW_LOCALHOST_ORIGINS=true`, the reference data from
`apps/web/e2e/fixtures/dev-seed.sql`, and a browser.

The seed's admin, `admin@nemouw.example`, starts with no password: the first
run sets one through "Forgot password" (the emailed link), later runs just
log in. The password is `PASSWORD` in `packages/e2e/src/auth.ts`.

## Run

From `frontend/`:

```bash
pnpm --filter admin test:e2e                              # builds, starts :3101, runs
PLAYWRIGHT_CHANNEL=msedge pnpm --filter admin test:e2e    # with installed Edge
```

An app already running on `E2E_PORT` (default 3101) is reused instead of
rebuilt. The syndicate test adds a specialty of its own (`E2E specialty …`)
each run, since a specialty has one syndicate per country.

What both suites share (the Playwright setup, logging in, calling the API,
reading emails) lives in `packages/e2e` (`@workspace/e2e/*`).
