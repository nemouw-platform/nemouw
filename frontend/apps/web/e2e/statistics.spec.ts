import { expect, test, type Page } from "@playwright/test"
import { callApi, letRateLimitRefill } from "@workspace/e2e/api"
import { logInSeeded } from "@workspace/e2e/auth"

import { requireSyndicates } from "./support/onboarding"
import { verifiedSpecialist } from "./support/public-profile"

/** A visit as the public profile records it, from one browser */
function recordEvent(
  page: Page,
  username: string,
  type: "profile_view" | "whatsapp_click",
  visitor: string
) {
  return callApi(page, "POST", `/specialists/${username}/events`, {
    data: { event_type: type, visitor_id: visitor },
  })
}

/** The page's content (pages visited before stay mounted, hidden) */
const main = (page: Page) => page.locator("main > div:visible")

test.describe("specialist statistics", () => {
  test.beforeEach(async ({ page }) => requireSyndicates(page))

  test("the home and the statistics page count views and WhatsApp taps", async ({
    page,
  }) => {
    const { username, email } = await verifiedSpecialist(page)
    // Two browsers open the profile, one twice (counted once a day), and
    // one of them taps WhatsApp
    await recordEvent(page, username, "profile_view", "e2e_visitor_one")
    await recordEvent(page, username, "profile_view", "e2e_visitor_one")
    await recordEvent(page, username, "profile_view", "e2e_visitor_two")
    await recordEvent(page, username, "whatsapp_click", "e2e_visitor_one")
    await letRateLimitRefill(page)
    await logInSeeded(page, email, /\/en\/dashboard$/)

    const card = main(page)
      .locator("[data-slot=card]")
      .filter({ hasText: "Last 30 days" })
    const tile = (scope: ReturnType<typeof main>, label: string) =>
      scope.locator("dl > div").filter({ hasText: label })
    await expect(tile(card, "Profile views")).toContainText("2")
    await expect(tile(card, "Profile views")).toContainText("Last 7 days: 2")
    await expect(tile(card, "Unique visitors")).toContainText("2")
    await expect(tile(card, "WhatsApp clicks")).toContainText("1")
    await expect(tile(card, "Click rate")).toContainText("50%")

    await card.getByRole("link", { name: "See daily statistics" }).click()
    await expect(page).toHaveURL(/\/en\/dashboard\/statistics$/)
    const content = main(page)
    await expect(
      content.getByRole("tab", { name: "Last 30 days" })
    ).toHaveAttribute("aria-selected", "true")
    await expect(tile(content, "Profile views")).toContainText("2")
    await expect(
      content.getByRole("figure").filter({ hasText: "Profile views per day" })
    ).toContainText("2 views")

    // A day's value on the chart, from the keyboard
    const chart = content.getByRole("group", {
      name: "WhatsApp clicks per day",
    })
    await chart.focus()
    await expect(content.getByRole("status")).toContainText("1 click")

    // Every day's figures, today first
    await content.getByText("Show the figures for each day").click()
    const today = content.getByRole("row").nth(1)
    await expect(today.getByRole("cell").nth(1)).toHaveText("2")
    await expect(today.getByRole("cell").nth(3)).toHaveText("1")

    await content.getByRole("tab", { name: "Last 7 days" }).click()
    await expect(content.getByRole("table").getByRole("row")).toHaveCount(8)
  })
})
