import { describe, expect, it } from "vitest"

import { withQuery } from "./query"

describe("withQuery", () => {
  it("adds only the parameters that have a value", () => {
    expect(
      withQuery("/admin/specialists", {
        verification_status: "pending",
        search: "",
        syndicate_id: undefined,
        page: 2,
      })
    ).toBe("/admin/specialists?verification_status=pending&page=2")
  })

  it("leaves the path alone without parameters", () => {
    expect(withQuery("/admin/specialists", {})).toBe("/admin/specialists")
  })
})
