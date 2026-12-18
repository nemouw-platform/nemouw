import { expect, test, type Page } from "@playwright/test"
import { callApi } from "@workspace/e2e/api"

import { logInAsAdmin, main } from "./support/admin"

/** A field of the open form, by its label (required ones carry a mark) */
const field = (page: Page, name: string) =>
  page.getByRole("dialog").getByRole("textbox", { name, exact: true })

const rowOf = (page: Page, text: string) =>
  main(page).getByRole("listitem").filter({ hasText: text })

/** Deletes the countries a run before left behind, so the code is free */
async function removeCountry(page: Page, iso: string) {
  const countries = await callApi<{ id: string; iso_code: string }[]>(
    page,
    "GET",
    "/countries"
  )
  for (const country of countries.filter((c) => c.iso_code === iso))
    await callApi(page, "DELETE", `/countries/${country.id}`)
}

test.describe("catalog", () => {
  test("adds a specialty, refuses its code twice, then retires it", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await page.goto("/en/catalog")
    await expect(
      main(page).getByRole("link", { name: "Specialties" })
    ).toHaveAttribute("aria-current", "page")

    const code = `e2e_${Date.now()}`
    const label = `E2E specialty ${code}`
    await main(page).getByRole("button", { name: "New specialty" }).click()
    await field(page, "Code").fill(code)
    await field(page, "Name").fill(label)
    await field(page, "Label in English").fill(label)
    await page.getByRole("dialog").getByRole("button", { name: "Add" }).click()
    await expect(rowOf(page, label)).toContainText(code)
    // Specialties are retired, never deleted
    await expect(
      rowOf(page, label).getByRole("button", { name: "Delete" })
    ).toHaveCount(0)

    await main(page).getByRole("button", { name: "New specialty" }).click()
    await field(page, "Code").fill(code)
    await field(page, "Name").fill(label)
    await field(page, "Label in English").fill(`${label} again`)
    await page.getByRole("dialog").getByRole("button", { name: "Add" }).click()
    await expect(
      page.getByRole("dialog").getByText("Another one already has this code")
    ).toBeVisible()
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Cancel" })
      .click()

    await main(page).getByLabel("Search specialties").fill(code)
    await expect(
      main(page)
        .getByRole("list", { name: "Specialties" })
        .getByRole("listitem")
    ).toHaveCount(1)
    await rowOf(page, label).getByRole("button", { name: "Edit" }).click()
    await page.getByRole("dialog").getByText("In use").click()
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Save changes" })
      .click()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(rowOf(page, label)).toContainText("Retired")
  })

  test("adds a condition with its translations, then deletes it", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await page.goto("/en/catalog")
    await main(page).getByRole("link", { name: "Conditions" }).click()
    await expect(page).toHaveURL(/\/en\/catalog\/conditions$/)

    const code = `e2e_${Date.now()}`
    const label = `E2E condition ${code}`
    await main(page).getByRole("button", { name: "New condition" }).click()
    await field(page, "Code").fill(code)
    await field(page, "Name").fill(label)
    await field(page, "Label in English").fill(label)
    await field(page, "Label in French").fill(`Trouble ${code}`)
    await page.getByRole("dialog").getByRole("button", { name: "Add" }).click()
    await expect(rowOf(page, label)).toBeVisible()

    // The French page names it in French
    await page.goto("/fr/catalog/conditions")
    await expect(rowOf(page, `Trouble ${code}`)).toBeVisible()

    await page.goto("/en/catalog/conditions")
    await rowOf(page, label).getByRole("button", { name: "Delete" }).click()
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Delete" })
      .click()
    await expect(rowOf(page, label)).toHaveCount(0)
  })

  test("adds a country, refuses its ISO code twice, keeps one in use", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await removeCountry(page, "CY")
    await page.goto("/en/catalog/countries")

    await main(page).getByRole("button", { name: "New country" }).click()
    await field(page, "Name in English").fill("Cyprus")
    await field(page, "ISO code").fill("cy")
    await field(page, "Currency").fill("eur")
    await field(page, "Phone code").fill("357")
    await page.getByRole("dialog").getByRole("button", { name: "Add" }).click()
    await expect(
      page.getByRole("dialog").getByText("Use + then 1 to 4 digits")
    ).toBeVisible()
    await field(page, "Phone code").fill("+357")
    await page.getByRole("dialog").getByRole("button", { name: "Add" }).click()
    await expect(rowOf(page, "Cyprus")).toContainText("CY · +357 · EUR")

    await main(page).getByRole("button", { name: "New country" }).click()
    await field(page, "Name in English").fill("Cyprus")
    await field(page, "ISO code").fill("CY")
    await field(page, "Currency").fill("EUR")
    await field(page, "Phone code").fill("+357")
    await page.getByRole("dialog").getByRole("button", { name: "Add" }).click()
    await expect(
      page.getByRole("dialog").getByText("Another country has this ISO code")
    ).toBeVisible()
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Cancel" })
      .click()

    // Lebanon has accounts and syndicates: it can't go
    await rowOf(page, "Lebanon").getByRole("button", { name: "Delete" }).click()
    const confirm = page.getByRole("alertdialog")
    await confirm.getByRole("button", { name: "Delete" }).click()
    await expect(
      confirm.getByText(/Accounts or syndicates use this country/)
    ).toBeVisible()
    await confirm.getByRole("button", { name: "Cancel" }).click()

    await rowOf(page, "Cyprus").getByRole("button", { name: "Delete" }).click()
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Delete" })
      .click()
    await expect(rowOf(page, "Cyprus")).toHaveCount(0)
  })
})
