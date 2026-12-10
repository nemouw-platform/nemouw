import { expect, test, type Page } from "@playwright/test"
import { callApi } from "@workspace/e2e/api"
import { acceptInvite, uniqueEmail } from "@workspace/e2e/auth"

import { ADMIN_EMAIL, logInAsAdmin } from "./support/admin"

/** The page's content (pages visited before stay mounted, hidden) */
const main = (page: Page) => page.locator("main > div:visible")

/**
 * A fresh account to change: a syndicate's staff member, invited through the
 * API (no code email, so the sign-up limit is not spent). Their email.
 */
async function inviteStaff(page: Page): Promise<string> {
  const syndicates = await callApi<{ id: string; name: string }[]>(
    page,
    "GET",
    "/syndicates"
  )
  const speech = syndicates.find((s) => s.name.includes("Speech Therapists"))
  const email = uniqueEmail("user")
  await callApi(page, "POST", `/syndicates/${speech!.id}/staff`, {
    data: {
      first_name: "Maya",
      last_name: "Khoury",
      email,
      title: "Registrar",
    },
  })
  return email
}

test.describe("users", () => {
  test("lists every account, by status and role, and searches them", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    const email = await inviteStaff(page)
    await page.goto("/en/users")
    const list = () => main(page).getByRole("list")

    await main(page).getByLabel("Search by name or email").fill(email)
    await main(page).getByLabel("Search by name or email").press("Enter")
    const row = list().getByRole("listitem").filter({ hasText: email })
    await expect(row).toContainText("Maya Khoury")
    await expect(row).toContainText("Syndicate staff")
    await expect(row).toContainText("Invited")

    // Not among the active accounts, nor the specialists
    await main(page).getByRole("tab", { name: "Active" }).click()
    await expect(
      main(page).getByText(`No account matches “${email}”.`)
    ).toBeVisible()
    await main(page).getByRole("tab", { name: "Invited" }).click()
    await expect(row).toBeVisible()
    await main(page).getByLabel("Role").click()
    await page.getByRole("option", { name: "Specialist" }).click()
    await expect(
      main(page).getByText(`No account matches “${email}”.`)
    ).toBeVisible()
  })

  test("edits an account, then suspends it and lifts the suspension", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    const email = await inviteStaff(page)
    // Only active accounts can be suspended
    await acceptInvite(page, email)
    await page.goto("/en/users")
    await main(page).getByLabel("Search by name or email").fill(email)
    await main(page).getByLabel("Search by name or email").press("Enter")
    await main(page)
      .getByRole("listitem")
      .filter({ hasText: email })
      .getByRole("link")
      .click()
    await expect(page).toHaveURL(/\/en\/users\/view\?id=/)
    await expect(
      main(page).getByRole("heading", { level: 1, name: "Maya Khoury" })
    ).toBeVisible()

    // Name, country and email language
    await main(page).getByLabel("Last name").fill("Khoury-Saad")
    await main(page).getByLabel("Country").click()
    await page.getByRole("option", { name: "Lebanon" }).click()
    await main(page).getByLabel("Email language").click()
    await page.getByRole("option", { name: "Français" }).click()
    await main(page).getByRole("button", { name: "Save" }).click()
    await expect(main(page).getByText("Saved")).toBeVisible()
    await expect(
      main(page).getByRole("heading", { level: 1, name: "Maya Khoury-Saad" })
    ).toBeVisible()
    await page.reload()
    await expect(main(page).getByLabel("Email language")).toContainText(
      "Français"
    )

    // Suspended, then back
    await main(page).getByRole("button", { name: "Suspend" }).click()
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Suspend" })
      .click()
    await expect(main(page).getByText("Suspended")).toBeVisible()
    await main(page).getByRole("button", { name: "Lift suspension" }).click()
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Lift suspension" })
      .click()
    await expect(
      main(page).getByRole("button", { name: "Suspend" })
    ).toBeVisible()
  })

  test("an admin's account is suspended from the admins' section, not here", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await page.goto("/en/users")
    await main(page).getByLabel("Search by name or email").fill(ADMIN_EMAIL)
    await main(page).getByLabel("Search by name or email").press("Enter")
    await main(page)
      .getByRole("listitem")
      .filter({ hasText: ADMIN_EMAIL })
      .getByRole("link")
      .click()
    await expect(main(page).getByText("Admin", { exact: true })).toBeVisible()
    await expect(
      main(page).getByRole("button", { name: "Suspend" })
    ).toHaveCount(0)
  })
})
