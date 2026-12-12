import { describe, expect, it } from "vitest"

import { beirutToday, rangeStart, scaleTop } from "./ranges"

describe("Beirut days", () => {
  it("uses Beirut's date, which can be a day ahead of UTC", () => {
    // 23:30 UTC is already the next day in Beirut (UTC+2 or +3)
    expect(beirutToday(new Date("2026-12-10T23:30:00Z"))).toBe("2026-12-11")
    expect(beirutToday(new Date("2026-12-10T12:00:00Z"))).toBe("2026-12-10")
  })

  it("counts today as the last day of a range", () => {
    const noon = new Date("2026-03-03T12:00:00Z")
    expect(rangeStart(1, noon)).toBe("2026-03-03")
    expect(rangeStart(7, noon)).toBe("2026-02-25")
    expect(rangeStart(30, noon)).toBe("2026-02-02")
  })
})

describe("scaleTop", () => {
  it("rounds up to 1, 2 or 5 times a power of ten", () => {
    expect(scaleTop(0)).toBe(1)
    expect(scaleTop(1)).toBe(1)
    expect(scaleTop(3)).toBe(5)
    expect(scaleTop(10)).toBe(10)
    expect(scaleTop(12)).toBe(20)
    expect(scaleTop(300)).toBe(500)
    expect(scaleTop(501)).toBe(1000)
  })
})
