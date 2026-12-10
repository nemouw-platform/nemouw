import { expect, test, type Page } from "@playwright/test"
import { callApi } from "@workspace/e2e/api"
import { uniqueEmail } from "@workspace/e2e/auth"
import { readResetToken } from "@workspace/e2e/mailbox"

import { logInAsAdmin } from "./support/admin"

const SPEECH = "Lebanese Syndicate of Speech Therapists"

/** The page's content (pages visited before stay mounted, hidden) */
const main = (page: Page) => page.locator("main > div:visible")

/**
 * A specialty of its own, so the test can set up a syndicate for it (one per
 * specialty and country). Its label, as the specialty select shows it.
 */
async function createSpecialty(page: Page): Promise<string> {
  const stamp = `${Date.now()}`
  const label = `E2E specialty ${stamp}`
  await callApi(page, "POST", "/specialties", {
    data: { code: `e2e_${stamp}`, name: `e2e_${stamp}`, label },
  })
  return label
}

async function choose(page: Page, field: string, option: string | RegExp) {
  // The first: the phone field's country picker comes after the selects
  await page.getByRole("dialog").getByLabel(field).first().click()
  await page.getByRole("option", { name: option }).click()
}

test.describe("syndicates", () => {
  test("lists every syndicate with its specialty and country, and searches them", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await page.goto("/en/syndicates")
    const list = main(page).getByRole("list", { name: "Syndicates" })
    const speech = list.getByRole("listitem").filter({ hasText: SPEECH })
    await expect(speech).toContainText("Speech therapy · Lebanon")

    await main(page).getByLabel("Search syndicates").fill("occupational")
    await expect(speech).toBeHidden()
    await expect(list.getByRole("listitem").first()).toContainText(
      "Occupational"
    )

    await main(page).getByLabel("Search syndicates").fill("no such syndicate")
    await expect(
      main(page).getByText("No syndicate matches “no such syndicate”.")
    ).toBeVisible()
  })

  test("sets up a syndicate with its owner, then manages its staff", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    const specialty = await createSpecialty(page)
    await page.goto("/en/syndicates")
    await main(page).getByRole("button", { name: "New syndicate" }).click()
    const dialog = page.getByRole("dialog")

    // Speech therapy in Lebanon already has one
    const name = `E2E Syndicate ${Date.now()}`
    const ownerEmail = uniqueEmail("owner")
    await dialog.getByRole("textbox", { name: "Name", exact: true }).fill(name)
    await choose(page, "Specialty", "Speech therapy")
    await choose(page, "Country", "Lebanon")
    await dialog.getByLabel("Contact email").fill(uniqueEmail("contact"))
    await dialog.getByLabel("Contact phone").fill("71 123 456")
    await dialog.getByLabel("First name").fill("Rana")
    await dialog.getByLabel("Last name").fill("Haddad")
    await dialog
      .getByRole("textbox", { name: "Email", exact: true })
      .fill(ownerEmail)
    await dialog.getByRole("button", { name: "Create syndicate" }).click()
    await expect(
      dialog.getByText(
        "This specialty already has a syndicate in this country."
      )
    ).toBeVisible()

    // A specialty with none yet: created, and its page opens
    await choose(page, "Specialty", specialty)
    await dialog.getByRole("button", { name: "Create syndicate" }).click()
    await expect(page).toHaveURL(/\/en\/syndicates\/view\?id=/)
    await expect(
      main(page).getByRole("heading", { level: 1, name })
    ).toBeVisible()
    await expect(main(page)).toContainText(`${specialty} · Lebanon`)

    // The owner was invited by email
    const staff = main(page).getByRole("list", { name: "Staff" })
    const owner = staff.getByRole("listitem").filter({ hasText: ownerEmail })
    await expect(owner).toContainText("Owner")
    await expect(owner).toContainText("Invite sent")
    expect(await readResetToken(ownerEmail)).toBeTruthy()

    // A typo in the owner's invite is fixed, and the invite sent again
    const fixedEmail = uniqueEmail("owner-fixed")
    await owner.getByRole("button", { name: "Fix email" }).click()
    await dialog.getByLabel("Email").fill(fixedEmail)
    await dialog.getByRole("button", { name: "Send invite again" }).click()
    await expect(dialog).toBeHidden()
    const fixedOwner = staff
      .getByRole("listitem")
      .filter({ hasText: fixedEmail })
    await expect(fixedOwner).toContainText("Owner")
    expect(await readResetToken(fixedEmail)).toBeTruthy()

    // Someone else joins the staff and takes over
    await main(page).getByRole("button", { name: "Invite staff" }).click()
    const memberEmail = uniqueEmail("staff")
    await dialog.getByLabel("First name").fill("Karim")
    await dialog.getByLabel("Last name").fill("Nassar")
    await dialog.getByLabel("Email").fill(memberEmail)
    await dialog.getByLabel("Title").fill("Registrar")
    await dialog.getByRole("button", { name: "Send invite" }).click()
    await expect(dialog).toBeHidden()
    const member = staff.getByRole("listitem").filter({ hasText: memberEmail })
    await member.getByRole("button", { name: "Make owner" }).click()
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Make owner" })
      .click()
    await expect(member).toContainText("Owner")
    await expect(fixedOwner).not.toContainText("Owner")
    // The former owner can be removed now
    await expect(
      fixedOwner.getByRole("button", { name: "Remove" })
    ).toBeVisible()
  })

  test("edits a syndicate's details and opens its specialists", async ({
    page,
  }) => {
    await logInAsAdmin(page)
    await page.goto("/en/syndicates")
    await main(page)
      .getByRole("listitem")
      .filter({ hasText: SPEECH })
      .getByRole("link")
      .click()
    await expect(page).toHaveURL(/\/en\/syndicates\/view\?id=/)

    const email = uniqueEmail("contact")
    await main(page).getByLabel("Contact email").fill(email)
    await main(page).getByRole("button", { name: "Save" }).click()
    await expect(main(page).getByText("Saved")).toBeVisible()
    await expect(main(page).getByLabel("Contact email")).toHaveValue(email)

    await main(page).getByRole("link", { name: "Specialists" }).click()
    await expect(page).toHaveURL(/\/en\/specialists\?syndicate=/)
    await expect(main(page).getByLabel("Syndicate")).toContainText(SPEECH)

    await page.goBack()
    await main(page).getByRole("link", { name: "All syndicates" }).click()
    await expect(page).toHaveURL(/\/en\/syndicates$/)
  })
})
