import { expect, type Page } from "@playwright/test"

import { readResetToken } from "./mailbox"

/** A password that passes every backend rule */
export const PASSWORD = "violet-harbor-lantern-42"

/**
 * The password input. A whole-name match, because "Show password" (eye
 * button) and "Password requirements" (checklist) also contain the word, and
 * the label's name ends with the required-field asterisk.
 */
export function passwordField(page: Page) {
  return page.getByLabel(/^Password\*?$/)
}

/** A fresh address per test, so throttles and "email taken" never collide */
export function uniqueEmail(tag: string): string {
  return `e2e-${tag}-${Date.now()}-${Math.floor(Math.random() * 1e4)}@example.com`
}

/** Logs in from the login page currently shown (or /en/login) */
export async function logIn(page: Page, email: string, password = PASSWORD) {
  if (!page.url().includes("/login")) await page.goto("/en/login")
  await page.getByLabel("Email address").fill(email)
  await passwordField(page).fill(password)
  await page.getByRole("button", { name: "Log in" }).click()
}

/** Requests a reset link and returns the token from the emailed link */
export async function requestResetToken(page: Page, email: string) {
  await page.goto("/en/forgot-password")
  await page.getByLabel("Email address").fill(email)
  await page.getByRole("button", { name: "Send reset link" }).click()
  await expect(
    page.getByRole("heading", { name: "Check your email" })
  ).toBeVisible()
  return readResetToken(email)
}

/**
 * Signs in a seeded account (e2e/fixtures/dev-seed.sql in the web app),
 * landing on `home`. The seed leaves it pending with no password: the
 * first run sets one through "Forgot password" (which also activates it),
 * later runs just log in.
 */
export async function logInSeeded(page: Page, email: string, home: RegExp) {
  await page.context().clearCookies()
  await logIn(page, email)
  const landed = await Promise.race([
    page.waitForURL(home).then(() => true),
    page
      .getByText("Invalid email or password.")
      .waitFor()
      .then(() => false),
  ])
  if (landed) return

  const token = await requestResetToken(page, email)
  await page.goto(`/en/reset-password#token=${encodeURIComponent(token)}`)
  await passwordField(page).fill(PASSWORD)
  await page.getByRole("button", { name: "Save new password" }).click()
  await expect(page.getByText("Password changed.")).toBeVisible()
  await logIn(page, email)
  await expect(page).toHaveURL(home)
}

/**
 * Accepts the invite last emailed to `email` (a syndicate's staff, an
 * admin) through the API: sets PASSWORD, which activates the account
 */
export async function acceptInvite(page: Page, email: string) {
  const token = await readResetToken(email)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"
  const response = await page.request.post(`${apiUrl}/v1/auth/password/reset`, {
    data: { token, new_password: PASSWORD },
  })
  expect(response.ok(), await response.text()).toBe(true)
}
