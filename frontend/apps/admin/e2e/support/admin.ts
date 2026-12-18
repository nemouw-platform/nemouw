import type { Page } from "@playwright/test"
import { logInSeeded } from "@workspace/e2e/auth"

/** The admin from the web app's e2e/fixtures/dev-seed.sql */
export const ADMIN_EMAIL = "admin@nemouw.example"

/** The seeded syndicate owner: not an admin, so refused here */
export const OWNER_EMAIL = "owner@syndicate.example"

/** Where an admin lands: the overview */
export const HOME = /\/en$/

/** Signs the seeded admin in, on the overview */
export function logInAsAdmin(page: Page) {
  return logInSeeded(page, ADMIN_EMAIL, HOME)
}

/** The page's content (pages visited before stay mounted, hidden) */
export const main = (page: Page) => page.locator("main > div:visible")
