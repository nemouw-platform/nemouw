import { describe, expect, it } from "vitest"

import { PAGE_SIZE, pageCount, searchParam } from "./paged-query"

describe("pageCount", () => {
  it("rounds up, with at least one page", () => {
    expect(pageCount(0)).toBe(1)
    expect(pageCount(PAGE_SIZE)).toBe(1)
    expect(pageCount(PAGE_SIZE + 1)).toBe(2)
  })
})

describe("searchParam", () => {
  it("sends what was typed, trimmed, and nothing when blank", () => {
    expect(searchParam("  Rana ")).toEqual({ search: "Rana" })
    expect(searchParam("   ")).toEqual({})
  })
})
