import { expect, test } from "@playwright/test"

test.describe("home page", () => {
  test("the hero's button opens the search", async ({ page }) => {
    await page.goto("/en")
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "The right specialist, verified and close to you",
      })
    ).toBeVisible()

    await page
      .getByRole("region", { name: /The right specialist/ })
      .getByRole("link", { name: "Find a specialist" })
      .click()
    await expect(page).toHaveURL(/\/en\/specialists$/)
  })

  test("a specialty opens the search for it", async ({ page }) => {
    await page.goto("/en")
    await page
      .getByRole("region", { name: "What kind of help are you looking for?" })
      .getByRole("link", { name: /^Speech therapy/ })
      .click()
    await expect(page).toHaveURL(/\/en\/specialists\?specialty=[\w-]+$/)
  })

  // The conditions section is hidden for now (app/[locale]/page.tsx)
  test.skip("a condition opens the search for it", async ({ page }) => {
    await page.goto("/en")
    await page.getByRole("link", { name: "Stuttering", exact: true }).click()
    await expect(page).toHaveURL(/\/en\/specialists\?condition=[\w-]+$/)
  })

  test("how it works plays its steps as the page scrolls", async ({ page }) => {
    await page.goto("/en#how-it-works")
    const steps = page.locator("#how-it-works")
    await expect(steps.getByText("Step 1 of 3")).toBeVisible()

    // Scroll to the end of the pinned part: the last step shows
    await steps.locator(":scope > div[style]").evaluate((track) => {
      const bottom = track.getBoundingClientRect().bottom + window.scrollY
      window.scrollTo({ top: bottom - window.innerHeight, behavior: "instant" })
    })
    await expect(steps.locator("[aria-current=step]")).toContainText(
      "Message them directly"
    )
  })

  test("with less motion, the steps simply follow each other", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" })
    const page = await context.newPage()
    await page.goto("/en")
    const steps = page.locator("#how-it-works li")
    await expect(steps).toHaveCount(3)
    for (const title of [
      "Search for the right specialist",
      "Check who they are",
      "Message them directly",
    ]) {
      await steps.getByRole("heading", { name: title }).scrollIntoViewIfNeeded()
      await expect(steps.getByRole("heading", { name: title })).toBeVisible()
    }
    await context.close()
  })

  test("the hero's join link leads to the specialists' section", async ({
    page,
  }) => {
    await page.goto("/en")
    await page.getByRole("link", { name: "Join Nemouw" }).click()
    await expect(page).toHaveURL(/#for-specialists$/)
    const join = page.locator("#for-specialists")
    await expect(join).toBeInViewport()
    await join.getByRole("link", { name: "Join as a specialist" }).click()
    await expect(page).toHaveURL(/\/en\/signup$/)
  })

  test("the map says how many work in a place and opens its search", async ({
    page,
  }) => {
    await page.goto("/en")
    const map = page.getByRole("list", { name: "Specialists by place" })
    await expect(map.getByRole("link")).toHaveCount(11)

    const tyre = map.getByRole("link", { name: /^Tyre: \d+ specialists$/ })
    await tyre.hover()
    // The label drawn over the map (screen readers get the link's name)
    const label = map
      .locator("span[aria-hidden=true]")
      .filter({ hasText: /^Tyre: \d+ specialists$/ })
    await expect(label).toHaveCSS("opacity", "1")

    await tyre.click()
    await expect(page).toHaveURL(/\/en\/specialists\?location=Tyre$/)
  })

  test("the bar is clear over the photo, and blurred once scrolled", async ({
    page,
  }) => {
    const bar = page.getByRole("banner")
    const look = () =>
      bar.evaluate((header) => {
        const style = getComputedStyle(header)
        return [style.backgroundColor, style.backdropFilter].join(" | ")
      })

    await page.goto("/en")
    // The photo starts at the very top, under the bar
    const hero = page.getByRole("region", { name: /The right specialist/ })
    expect((await hero.boundingBox())?.y).toBe(0)
    await expect.poll(look).toBe("rgba(0, 0, 0, 0) | none")

    await page.mouse.wheel(0, 400)
    await expect.poll(look).toMatch(/blur/)

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
    await expect.poll(look).toBe("rgba(0, 0, 0, 0) | none")

    // Other pages keep the blurred bar from the start
    await page.goto("/en/specialists")
    await expect.poll(look).toMatch(/blur/)
  })
})
