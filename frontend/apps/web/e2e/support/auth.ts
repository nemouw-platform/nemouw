import { expect, type Page } from "@playwright/test"

import { passwordField, PASSWORD } from "@workspace/e2e/auth"

// The sign-in helpers both apps use
export {
  logIn,
  passwordField,
  PASSWORD,
  requestResetToken,
  uniqueEmail,
} from "@workspace/e2e/auth"

/** The backend's DEV_FIXED_OTP (backend/.env); every sign-up code is this */
export const OTP = process.env.E2E_OTP ?? "000000"

/** Step 1 of sign-up; resolves on the code step */
export async function submitSignupDetails(page: Page, email: string) {
  await page.goto("/en/signup")
  await page.getByLabel("First name").fill("Rana")
  await page.getByLabel("Last name").fill("Haddad")
  await page.getByLabel("Email address").fill(email)
  await page.getByRole("button", { name: "Send my code" }).click()
  await expect(page).toHaveURL(/\/en\/signup\/verify\?email=/)
}

/** Types the code into the six boxes (the form submits itself when full) */
export async function enterCode(page: Page, code: string) {
  await page.locator("#code").fill(code)
}

/** The whole sign-up; resolves signed in, on onboarding */
export async function signUp(page: Page, email: string, password = PASSWORD) {
  await submitSignupDetails(page, email)
  await enterCode(page, OTP)
  await expect(page).toHaveURL(/\/en\/signup\/password/)
  await passwordField(page).fill(password)
  await page.getByRole("button", { name: "Create my account" }).click()
  await expect(page).toHaveURL(/\/en\/onboarding$/)
}
