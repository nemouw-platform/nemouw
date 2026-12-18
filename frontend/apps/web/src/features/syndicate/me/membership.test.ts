import { describe, expect, it } from "vitest"

import { findMember } from "@/features/syndicate/me/membership"

describe("findMember", () => {
  it("finds the signed-in user on the staff, or nothing", () => {
    const staff = [
      { id: "s1", user: { id: "u1" } },
      { id: "s2", user: { id: "u2" } },
    ]
    expect(findMember(staff, "u2")?.id).toBe("s2")
    expect(findMember(staff, "u9")).toBeUndefined()
  })
})
