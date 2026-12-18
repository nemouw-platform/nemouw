import { expect, test } from "@playwright/test"

import { letRateLimitRefill } from "@workspace/e2e/api"
import { requireSyndicates } from "./support/onboarding"
import { verifiedSpecialist } from "./support/public-profile"

test.describe("search", () => {
  test("find a specialist by name, narrow with filters, open a profile", async ({
    page,
  }) => {
    await requireSyndicates(page)
    // Rana Haddad, $40-60 a session, speaks Arabic
    const { username } = await verifiedSpecialist(page)
    await page.context().clearCookies()
    await letRateLimitRefill(page)

    await page.goto("/en/specialists")
    await expect(
      page.getByRole("heading", { level: 1, name: "Find a specialist" })
    ).toBeVisible()

    // Free text
    await page.getByPlaceholder("Condition, name or specialty").fill("Haddad")
    await page.getByRole("button", { name: "Search", exact: true }).click()
    await expect(page).toHaveURL(/[?&]q=Haddad/)
    const results = page.getByRole("article")
    await expect(results.first()).toContainText("Rana Haddad")

    // A pill: no one named Haddad costs $25 or less
    await page.getByRole("button", { name: "Price" }).click()
    await page.getByRole("button", { name: "Up to $25" }).click()
    await page.getByRole("button", { name: "Show results" }).click()
    await expect(page).toHaveURL(/maxPrice=25/)
    await expect(page.getByText("No one matches yet")).toBeVisible()
    // The pill now says what it filters by
    const toolbar = page.getByRole("toolbar", { name: "Filters" })
    await expect(
      toolbar.getByRole("button", { name: "Up to $25" })
    ).toBeVisible()

    // Clearing the filters keeps the words
    await page.getByRole("button", { name: "Clear all" }).click()
    await expect(page).not.toHaveURL(/maxPrice/)
    await expect(page).toHaveURL(/q=Haddad/)
    await expect(results.first()).toContainText("Rana Haddad")

    // All filters: several at once, applied together
    await page.getByRole("button", { name: "All filters" }).click()
    const panel = page.getByRole("dialog", { name: "All filters" })
    await panel.getByRole("button", { name: "Arabic" }).click()
    await panel.getByRole("button", { name: "Mon", exact: true }).click()
    await panel.getByRole("button", { name: "Show results" }).click()
    await expect(page).toHaveURL(/lang=ar/)
    await expect(page).toHaveURL(/days=monday/)
    await expect(
      toolbar.getByRole("button", { name: "All filters (2)" })
    ).toBeVisible()
    await expect(results.first()).toContainText("Rana Haddad")

    // A card opens the profile
    await page.goto(`/en/specialists?q=Haddad&lang=ar`)
    await page.getByRole("link", { name: "Rana Haddad" }).first().click()
    await expect(page).toHaveURL(/\/en\/specialists\/rana\.\d+$/)
    await expect(
      page.getByRole("heading", { level: 1, name: "Rana Haddad" })
    ).toBeVisible()
    expect(username).toMatch(/^rana\./)
  })

  test("near me finds specialists whose clinic is pinned, nearest first", async ({
    page,
  }) => {
    await requireSyndicates(page)
    // Her clinic is pinned in Hamra, Beirut
    await verifiedSpecialist(page)
    await page.context().clearCookies()
    await letRateLimitRefill(page)

    // What "Near me" sets, from a point a few hundred metres away
    await page.goto("/en/specialists?q=Haddad&near=33.896,35.483&sort=distance")
    const first = page.getByRole("article").first()
    await expect(first).toContainText("Rana Haddad")
    await expect(first).toContainText(/Beirut · [\d.]+ km away/)
    await expect(page.getByText("Near you")).toBeVisible()
  })

  test("a hand-edited URL with nonsense still searches", async ({ page }) => {
    await page.goto("/en/specialists?age=-4&lang=xx&sort=random&page=0")
    await expect(
      page.getByRole("heading", { level: 1, name: "Find a specialist" })
    ).toBeVisible()
    await expect(
      page.getByRole("button", { name: "All filters" })
    ).toBeVisible()
  })
})
