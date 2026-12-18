import { expect, test, type Request } from "@playwright/test"

import { letRateLimitRefill } from "@workspace/e2e/api"
import { requireSyndicates } from "./support/onboarding"
import { verifiedSpecialist } from "./support/public-profile"

/** The analytics event of this kind, sent for this specialist */
const isEvent = (username: string, type: string) => (request: Request) =>
  request.method() === "POST" &&
  request.url().endsWith(`/specialists/${username}/events`) &&
  request.postDataJSON()?.event_type === type

test.describe("public profile", () => {
  test.beforeEach(async ({ page }) => requireSyndicates(page))

  test("a verified specialist's page shows who they are and how to reach them", async ({
    page,
  }) => {
    const { username } = await verifiedSpecialist(page)
    // Anyone can see it: no session needed
    await page.context().clearCookies()
    await letRateLimitRefill(page)
    // Opening the page counts a view for the specialist's statistics
    const viewed = page.waitForRequest(isEvent(username, "profile_view"))
    await page.goto(`/en/specialists/${username}`)
    const view = await viewed
    const visitor = view.postDataJSON().visitor_id
    expect(visitor).toMatch(/^[0-9a-f]{32}$/)
    expect((await view.response())?.status()).toBe(202)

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

    // A tap on WhatsApp counts too, from the same visitor (the chat itself
    // is not opened here)
    await page
      .context()
      .route("https://wa.me/**", (route) => route.fulfill({ body: "" }))
    const tapped = page.waitForRequest(isEvent(username, "whatsapp_click"))
    const chat = page.waitForEvent("popup")
    await card.getByRole("link", { name: "WhatsApp", exact: true }).click()
    const tap = await tapped
    expect(tap.postDataJSON().visitor_id).toBe(visitor)
    expect((await tap.response())?.status()).toBe(202)
    await (await chat).close()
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
