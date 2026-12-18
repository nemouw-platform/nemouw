import { describe, expect, it } from "vitest"

import { PAGE_SIZE } from "../paged-list/paged-query"
import { queueParams } from "./review-queue"

describe("queueParams", () => {
  it("asks each tab for its own status", () => {
    expect(queueParams({ tab: "toReview", search: "", page: 1 })).toEqual({
      verification_status: "pending",
      page: 1,
      page_size: PAGE_SIZE,
    })
    expect(
      queueParams({ tab: "verified", search: "", page: 2 }).verification_status
    ).toBe("active")
    expect(
      queueParams({ tab: "rejected", search: "", page: 1 }).verification_status
    ).toBe("rejected")
    expect(
      queueParams({ tab: "all", search: "", page: 1 }).verification_status
    ).toBeUndefined()
  })

  it("searches what was typed, trimmed and without a username's @", () => {
    expect(
      queueParams({ tab: "all", search: "  @Rana.H ", page: 1 }).search
    ).toBe("Rana.H")
    expect(
      queueParams({ tab: "all", search: "Rana Haddad", page: 1 }).search
    ).toBe("Rana Haddad")
    expect(
      queueParams({ tab: "all", search: "   ", page: 1 })
    ).not.toHaveProperty("search")
  })
})
