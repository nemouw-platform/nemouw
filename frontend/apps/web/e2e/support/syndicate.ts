import type { Page } from "@playwright/test"
import { logInSeeded } from "@workspace/e2e/auth"

/** The speech therapists' syndicate owner from e2e/fixtures/dev-seed.sql */
export const OWNER_EMAIL = "owner@syndicate.example"

/** Signs the seeded owner in, on the review queue */
export function logInAsOwner(page: Page) {
  return logInSeeded(page, OWNER_EMAIL, /\/en\/syndicate$/)
}
