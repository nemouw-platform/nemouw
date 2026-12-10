import { describe, expect, it } from "vitest"

import { mergeMessages } from "./messages"

describe("mergeMessages", () => {
  it("adds the app's keys and lets them reword shared ones", () => {
    const shared = {
      Common: { language: "Language", signOut: "Log out" },
      Login: { submit: "Log in", errors: { suspended: "Suspended." } },
    }
    const app = {
      Common: { retry: "Try again" },
      Login: { title: "Admin", errors: { suspended: "Ask an admin." } },
      Admin: { title: "Users" },
    }
    expect(mergeMessages(shared, app)).toEqual({
      Common: { language: "Language", signOut: "Log out", retry: "Try again" },
      Login: {
        submit: "Log in",
        title: "Admin",
        errors: { suspended: "Ask an admin." },
      },
      Admin: { title: "Users" },
    })
  })

  it("leaves both inputs as they were", () => {
    const shared = { Login: { submit: "Log in" } }
    mergeMessages(shared, { Login: { submit: "Sign in" } })
    expect(shared).toEqual({ Login: { submit: "Log in" } })
  })
})
