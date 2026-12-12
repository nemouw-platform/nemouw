import { expect, test } from "@playwright/test"

test.describe("footer and legal pages", () => {
  test("the footer opens the privacy policy and the terms", async ({
    page,
  }) => {
    await page.goto("/en/specialists")
    const footer = page.getByRole("contentinfo")
    const legal = footer.getByRole("navigation", { name: "Legal" })

    await legal.getByRole("link", { name: "Privacy policy" }).click()
    await expect(page).toHaveURL(/\/en\/privacy$/)
    await expect(page).toHaveTitle("Privacy policy · Nemouw")
    await expect(
      page.getByRole("heading", { level: 1, name: "Privacy policy" })
    ).toBeVisible()
    await expect(page.getByText(/^Last updated /)).toBeVisible()

    await page
      .getByRole("contentinfo")
      .getByRole("link", { name: "Terms of use" })
      .click()
    await expect(page).toHaveURL(/\/en\/terms$/)
    await expect(
      page.getByRole("heading", { level: 1, name: "Terms of use" })
    ).toBeVisible()
  })

  test("the list of sections jumps to each one", async ({ page }) => {
    await page.goto("/en/privacy")
    await page
      .getByRole("navigation", { name: "On this page" })
      .getByRole("link", { name: "How long we keep it" })
      .click()

    await expect(page).toHaveURL(/#how-long$/)
    // Glides to rest just below the pinned bar, clear of it
    const heading = page.getByRole("heading", { name: "How long we keep it" })
    const barBottom = await page
      .getByRole("banner")
      .evaluate((bar) => bar.getBoundingClientRect().bottom)
    const gapBelowBar = () =>
      heading.evaluate(
        (h, bottom) => h.getBoundingClientRect().top - bottom,
        barBottom
      )
    await expect
      .poll(async () => {
        const gap = await gapBelowBar()
        return gap >= 0 && gap < 60
      })
      .toBe(true)
  })

  test("Arabic reads right to left, with the contact address left to right", async ({
    page,
  }) => {
    await page.goto("/ar/privacy")
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
    await expect(
      page.getByRole("heading", { level: 1, name: "سياسة الخصوصية" })
    ).toBeVisible()
    const email = page.getByRole("link", { name: /@/ }).first()
    await expect(email).toHaveAttribute("dir", "ltr")
    await expect(email).toHaveAttribute("href", /^mailto:/)
  })
})
