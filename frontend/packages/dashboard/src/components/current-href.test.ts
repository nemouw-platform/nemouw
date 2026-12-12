import { describe, expect, it } from "vitest"

import { currentHref } from "./current-href"

const items = [
  { href: "/" },
  { href: "/syndicates" },
  { href: "/syndicate" },
  { href: "/syndicate/staff" },
]

describe("currentHref", () => {
  it("marks the page's own item", () => {
    expect(currentHref(items, "/syndicates")).toBe("/syndicates")
    expect(currentHref(items, "/syndicate/staff")).toBe("/syndicate/staff")
  })

  it("marks a record's section, the longest that contains it", () => {
    expect(currentHref(items, "/syndicates/view")).toBe("/syndicates")
    expect(currentHref(items, "/syndicate/specialist")).toBe("/syndicate")
    expect(currentHref(items, "/syndicate/staff/new")).toBe("/syndicate/staff")
  })

  it("marks home only on the home page", () => {
    expect(currentHref(items, "/")).toBe("/")
    expect(currentHref(items, "/users")).toBeUndefined()
  })
})
