import { expect, test } from "@playwright/test"

import { letRateLimitRefill } from "@workspace/e2e/api"
import { logIn, signUp, uniqueEmail } from "./support/auth"
import {
  chooseSyndicate,
  onboard,
  requireSyndicates,
} from "./support/onboarding"
import { verifiedSpecialist } from "./support/public-profile"

test.describe("account settings", () => {
  test.beforeEach(async ({ page }) => {
    await requireSyndicates(page)
    await signUp(page, uniqueEmail("settings"))
    await onboard(page)
    await page.getByRole("link", { name: "Settings" }).first().click()
    await expect(page).toHaveURL(/\/en\/dashboard\/settings$/)
  })

  test("change the username", async ({ page }) => {
    const username = page.getByLabel(/^Username/)

    // Reserved names pass the format but the server refuses them
    await username.fill("admin")
    await page.getByRole("button", { name: "Save username" }).click()
    await expect(
      page.getByText("This username isn't available. Try another.")
    ).toBeVisible()

    const next = `rana.new.${Date.now() % 1e8}`
    await username.fill(next)
    await page.getByRole("button", { name: "Save username" }).click()
    await expect(page.getByText("Saved", { exact: true })).toBeVisible()

    // Every page shows the new one
    await page.getByRole("link", { name: "Overview" }).first().click()
    await expect(page.getByText(`Signed in as @${next}`)).toBeVisible()
  })

  test("move to another syndicate while not verified", async ({ page }) => {
    await chooseSyndicate(page, /Occupational Therapists/)
    await page.getByLabel(/^Member number/).fill(`OT-${Date.now()}`)
    await page.getByRole("button", { name: "Save membership" }).click()
    await expect(page.getByText("Saved", { exact: true })).toBeVisible()

    await page.reload()
    await expect(page.getByLabel(/^Syndicate/)).toContainText(
      "Occupational Therapists"
    )
  })
})

test.describe("account settings once verified", () => {
  test("the syndicate and member number are locked", async ({ page }) => {
    await requireSyndicates(page)
    const { email } = await verifiedSpecialist(page)
    await page.context().clearCookies()
    await letRateLimitRefill(page)
    await logIn(page, email)
    await expect(page).toHaveURL(/\/en\/dashboard$/)
    await page.goto("/en/dashboard/settings")

    // Shown, not editable, and nothing to save
    await expect(
      page.getByText("Your syndicate verified you with these details")
    ).toBeVisible()
    await expect(page.getByLabel(/^Member number/)).not.toBeEditable()
    await expect(
      page.getByText("Locked: your syndicate has verified your profile.")
    ).toHaveCount(2)
    await expect(
      page.getByRole("button", { name: "Save membership" })
    ).toHaveCount(0)
  })
})
