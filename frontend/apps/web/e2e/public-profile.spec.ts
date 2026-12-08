import { expect, test, type Page } from "@playwright/test"

import { requireSyndicates } from "./support/onboarding"
import { verifiedSpecialist } from "./support/public-profile"

/**
 * The Next server renders profiles by calling the backend from this same
 * machine, so it shares the rate limit (about 5 requests a second per IP)
 * that the test's own setup calls just used up: let it refill
 */
function letRateLimitRefill(page: Page) {
  return page.waitForTimeout(3000)
}

test.describe("public profile", () => {
  test.beforeEach(async ({ page }) => requireSyndicates(page))

  test("a verified specialist's page shows who they are and how to reach them", async ({
    page,
  }) => {
    const username = await verifiedSpecialist(page)
    // Anyone can see it: no session needed
    await page.context().clearCookies()
    await letRateLimitRefill(page)
    await page.goto(`/en/specialists/${username}`)

    await expect(page).toHaveTitle(
      "Rana Haddad, Speech and language therapist · Nemouw"
    )
    await expect(
      page.getByRole("heading", { level: 1, name: "Rana Haddad" })
    ).toBeVisible()
    await expect(
      page.getByRole("img", { name: "Verified specialist" })
    ).toBeVisible()
    await expect(
      page.getByText("Helping children find their words, one session at a time")
    ).toBeVisible()

    // The facts
    await expect(page.getByText("Years of experience")).toBeVisible()
    await expect(page.getByText("$40 – $60", { exact: true })).toBeVisible()
    await expect(page.getByText("3–12")).toBeVisible()
    await expect(page.getByText("Arabic")).toBeVisible()

    // Where and when, with the hours
    await expect(page.getByText("Hamra clinic")).toBeVisible()
    await expect(page.getByRole("row", { name: /Monday/ })).toContainText(
      "9:00 AM–1:00 PM3:00 PM–6:00 PM"
    )
    await expect(page.getByRole("row", { name: /Sunday/ })).toContainText(
      "Closed"
    )
    await expect(
      page.getByRole("link", { name: "Directions" })
    ).toHaveAttribute("href", /google\.com\/maps/)

    // The verified credential, and the syndicate that verified it
    await expect(
      page.getByText("Licence to practise speech therapy")
    ).toBeVisible()
    await expect(
      page.getByText("Verified by Lebanese Syndicate of Speech Therapists")
    ).toBeVisible()

    // The "@username" people copy from the site leads to the same page
    await page.goto(`/en/specialists/@${username}`)
    await expect(page).toHaveURL(new RegExp(`/en/specialists/${username}$`))

    // Reaching them
    await expect(
      page.getByRole("link", { name: "Message on WhatsApp" }).first()
    ).toHaveAttribute("href", "https://wa.me/96176533682")

    // The floating contact card shows only once the hero's buttons have
    // scrolled away: one set of contact buttons on screen at a time
    const card = page.getByRole("complementary", {
      name: "Contact Rana Haddad",
    })
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(card).toBeHidden()
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(card).toBeVisible()
    await expect(card.getByText("$40 – $60 / session")).toBeVisible()
    await expect(
      card.getByRole("link", { name: "WhatsApp", exact: true })
    ).toHaveAttribute("href", "https://wa.me/96176533682")
    await expect(card.getByRole("link", { name: "Call" })).toHaveAttribute(
      "href",
      "tel:+9611345678"
    )
  })

  test("an unknown username shows not found, kept out of search engines", async ({
    page,
  }) => {
    // Something that cannot be a username never reaches the backend
    await page.goto("/en/specialists/rana%20h")
    await expect(
      page.getByRole("heading", { name: "We couldn't find this specialist" })
    ).toBeVisible()

    await letRateLimitRefill(page)
    // The page streams, so the status stays 200; Next marks it noindex
    await page.goto("/en/specialists/no-such-person-here")
    await expect(
      page.getByRole("heading", { name: "We couldn't find this specialist" })
    ).toBeVisible()
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]').first()
    ).toBeAttached()
  })
})
