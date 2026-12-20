import { describe, expect, it } from "vitest"

import { pinPlacement, sceneMaxWidth, scrollProgress, stepAt } from "./steps"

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

describe("pinPlacement", () => {
  const screen = { viewport: 900, bar: 80, margin: 24 }

  it("centers the part in the room below the bar", () => {
    // 772 of room, a 572 part: 100 above it and below it
    expect(pinPlacement({ ...screen, content: 572 })).toEqual({
      room: 772,
      top: 204,
    })
  })

  it("pins a part that fills the room right below the bar", () => {
    expect(pinPlacement({ ...screen, content: 900 }).top).toBe(104)
  })
})

describe("sceneMaxWidth", () => {
  it("gives a stacked picture the height the words leave", () => {
    // 700 of room, the words and gaps take 400: the picture gets 300 tall
    expect(
      sceneMaxWidth({ room: 700, content: 800, scene: 400, stacked: true })
    ).toBe(360)
  })

  it("gives the same answer whatever size the picture is now", () => {
    const shrunk = { room: 700, content: 700, scene: 300, stacked: true }
    const full = { room: 700, content: 800, scene: 400, stacked: true }
    expect(sceneMaxWidth(shrunk)).toBe(sceneMaxWidth(full))
  })

  it("gives a picture beside the words the whole room", () => {
    expect(
      sceneMaxWidth({ room: 500, content: 640, scene: 640, stacked: false })
    ).toBe(600)
  })

  it("keeps the picture from getting too small", () => {
    expect(
      sceneMaxWidth({ room: 400, content: 900, scene: 300, stacked: true })
    ).toBe(168)
  })
})
