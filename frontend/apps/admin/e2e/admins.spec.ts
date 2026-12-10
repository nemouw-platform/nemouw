import { expect, test, type Page } from "@playwright/test"
import { callApi } from "@workspace/e2e/api"
import { acceptInvite, uniqueEmail } from "@workspace/e2e/auth"
import { readResetToken } from "@workspace/e2e/mailbox"

import { ADMIN_EMAIL, logInAsAdmin } from "./support/admin"

/** The page's content (pages visited before stay mounted, hidden) */
const main = (page: Page) => page.locator("main > div:visible")

async function openAdmin(page: Page, email: string) {
  await page.goto("/en/admins")
  await main(page).getByLabel("Search admins").fill(email)
  await main(page)
    .getByRole("listitem")
    .filter({ hasText: email })
    .getByRole("link")
    .click()
  await expect(page).toHaveURL(/\/en\/admins\/view\?id=/)
}

test.describe("admins", () => {
  test("invites an admin, who shows as invited", async ({ page }) => {
    await logInAsAdmin(page)
    await page.goto("/en/admins")
    const me = main(page).getByRole("listitem").filter({ hasText: ADMIN_EMAIL })
    await expect(me).toContainText("(you)")

    await main(page).getByRole("button", { name: "Invite admin" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByLabel("First name").fill("Nour")
    await dialog.getByLabel("Last name").fill("Saleh")
    await dialog.getByLabel("Email").fill(ADMIN_EMAIL)
    await dialog.getByRole("button", { name: "Send invite" }).click()
    await expect(
      dialog.getByText("This email already has a Nemouw account.")
    ).toBeVisible()

    const email = uniqueEmail("admin")
    await dialog.getByLabel("Email").fill(email)
    await dialog.getByRole("button", { name: "Send invite" }).click()
    await expect(page).toHaveURL(/\/en\/admins\/view\?id=/)
    await expect(
      main(page).getByRole("heading", { level: 1, name: "Nour Saleh" })
    ).toBeVisible()
    await expect(main(page).getByText("Invited")).toBeVisible()
    // Not accepted yet: nothing to suspend
    await expect(
      main(page).getByRole("button", { name: "Suspend" })
    ).toHaveCount(0)
    expect(await readResetToken(email)).toBeTruthy()
  })

  test("suspends an admin and lifts it; never yourself", async ({ page }) => {
    await logInAsAdmin(page)
    const email = uniqueEmail("admin")
    await callApi(page, "POST", "/admins", {
      data: { first_name: "Nour", last_name: "Saleh", email },
    })
    await acceptInvite(page, email)

    await openAdmin(page, email)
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
    await expect(main(page).getByText("Active")).toBeVisible()

    // Their account details are edited with everyone else's
    await main(page).getByRole("link", { name: "Edit account" }).click()
    await expect(page).toHaveURL(/\/en\/users\/view\?id=/)
    await main(page).getByRole("link", { name: "Admin access" }).click()
    await expect(page).toHaveURL(/\/en\/admins\/view\?id=/)

    await openAdmin(page, ADMIN_EMAIL)
    await expect(main(page).getByText("This is you.")).toBeVisible()
    await expect(
      main(page).getByRole("button", { name: "Suspend" })
    ).toHaveCount(0)
  })
})
