import { expect, test, type Page } from "@playwright/test"

import { logInAsAdmin } from "./support/admin"

/** The page's content (pages visited before stay mounted, hidden) */
const main = (page: Page) => page.locator("main > div:visible")

test.describe("specialists", () => {
  test("every specialist across syndicates, narrowed by syndicate", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await page.goto("/en/specialists")
    await expect(
      main(page).getByRole("heading", { level: 1, name: "Specialists" })
    ).toBeVisible()
    await expect(main(page).getByLabel("Syndicate")).toContainText(
      "All syndicates"
    )

    await main(page).getByLabel("Syndicate").click()
    await page
      .getByRole("option", { name: "Lebanese Syndicate of Speech Therapists" })
      .click()
    await main(page).getByRole("tab", { name: "All" }).click()
    const rows = main(page).getByRole("listitem")
    await expect(
      rows.first().or(main(page).getByText("No specialists here yet."))
    ).toBeVisible()
    test.skip(
      (await rows.count()) === 0,
      "No specialists yet: run the web onboarding tests first"
    )
    // Each row names its syndicate
    await expect(rows.first()).toContainText(
      "Lebanese Syndicate of Speech Therapists"
    )

    // A row opens the review, which leads back to the list
    await rows.first().getByRole("link").click()
    await expect(page).toHaveURL(/\/en\/specialists\/review\?id=/)
    await expect(
      main(page).getByRole("heading", { level: 1, name: "Review a specialist" })
    ).toBeVisible()
    await main(page).getByRole("link", { name: "All specialists" }).click()
    await expect(page).toHaveURL(/\/en\/specialists$/)
  })
})
