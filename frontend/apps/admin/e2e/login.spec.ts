import { expect, test } from "@playwright/test"
import { logIn } from "@workspace/e2e/auth"

import { ADMIN_EMAIL, HOME, logInAsAdmin, OWNER_EMAIL } from "./support/admin"

test.describe("signing in", () => {
  test("signed out, every page leads to the login page and back", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await page.context().clearCookies()

    await page.goto("/en/syndicates")
    await expect(page).toHaveURL(/\/en\/login\?next=%2Fsyndicates$/)
    await logIn(page, ADMIN_EMAIL)
    await expect(page).toHaveURL(/\/en\/syndicates$/)
  })

  test("a wrong password gets one neutral message", async ({ page }) => {
    await logIn(page, ADMIN_EMAIL, "not-the-password-1")
    await expect(page.getByText("Invalid email or password.")).toBeVisible()
    await expect(page).toHaveURL(/\/en\/login$/)
  })

  test("only admins get in", async ({ page }) => {
    await logIn(page, OWNER_EMAIL)
    const refused = page.getByText("Only Nemouw admins can sign in here.", {
      exact: false,
    })
    const noPassword = page.getByText("Invalid email or password.")
    await expect(refused.or(noPassword)).toBeVisible()
    test.skip(
      await noPassword.isVisible(),
      "The seeded owner has no password yet: run the web syndicate tests first"
    )
    await expect(page).toHaveURL(/\/en\/login$/)
  })

  test("the menu reaches every section, and logging out ends the session", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    const nav = page.getByRole("navigation").first()
    await nav.getByRole("link", { name: "Syndicates" }).click()
    await expect(page).toHaveURL(/\/en\/syndicates$/)
    await expect(
      page.getByRole("heading", { level: 1, name: "Syndicates" })
    ).toBeVisible()
    await nav.getByRole("link", { name: "Specialists" }).click()
    await expect(page).toHaveURL(/\/en\/specialists$/)
    await nav.getByRole("link", { name: "Overview" }).click()
    await expect(page).toHaveURL(HOME)

    await page.getByRole("button", { name: "Log out" }).click()
    await expect(page).toHaveURL(/\/en\/login$/)
    await page.goto("/en/specialists")
    await expect(page).toHaveURL(/\/en\/login\?next=/)
  })
})
