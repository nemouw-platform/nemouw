import { describe, expect, it } from "vitest"

import { fitScale, scrollProgress, stepAt } from "./steps"

describe("scrollProgress", () => {
  const section = { sectionHeight: 3000, pinnedHeight: 800, pinOffset: 80 }

  it("is 0 until the section reaches the pin", () => {
    expect(scrollProgress({ ...section, sectionTop: 500 })).toBe(0)
    expect(scrollProgress({ ...section, sectionTop: 80 })).toBe(0)
  })

  it("grows as the page scrolls through the section", () => {
    // 1100 of the 2200 px it can travel
    expect(scrollProgress({ ...section, sectionTop: -1020 })).toBe(0.5)
  })

  it("stops at 1 once the section's end leaves", () => {
    expect(scrollProgress({ ...section, sectionTop: -5000 })).toBe(1)
  })

  it("is 0 when the section is no taller than its pinned part", () => {
    expect(
      scrollProgress({ ...section, sectionHeight: 800, sectionTop: -100 })
    ).toBe(0)
  })
})

describe("stepAt", () => {
  it("gives each step an equal share", () => {
    expect(stepAt(0, 3)).toBe(0)
    expect(stepAt(0.32, 3)).toBe(0)
    expect(stepAt(0.34, 3)).toBe(1)
    expect(stepAt(0.7, 3)).toBe(2)
  })

  it("keeps the last step at the very end", () => {
    expect(stepAt(1, 3)).toBe(2)
  })

  it("stays within the steps", () => {
    expect(stepAt(-0.2, 3)).toBe(0)
    expect(stepAt(1.5, 3)).toBe(2)
    expect(stepAt(0.5, 0)).toBe(0)
  })
})

describe("fitScale", () => {
  it("leaves content that fits as it is", () => {
    expect(fitScale(600, 500)).toBe(1)
    expect(fitScale(600, 600)).toBe(1)
  })

  it("shrinks taller content to its room", () => {
    expect(fitScale(500, 625)).toBe(0.8)
  })

  it("stops shrinking where it would get too small", () => {
    expect(fitScale(200, 1000)).toBe(0.6)
    expect(fitScale(0, 500)).toBe(1)
  })
})
