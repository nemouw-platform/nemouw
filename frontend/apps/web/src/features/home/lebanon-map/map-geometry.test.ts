import { describe, expect, it } from "vitest"

import { LEBANON_OUTLINE, MAP_PLACES } from "./lebanon"
import {
  buildDotMap,
  isInside,
  isNear,
  roundedTotal,
  type GeoPoint,
} from "./map-geometry"

const square: GeoPoint[] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]
const triangle: GeoPoint[] = [
  [0, 0],
  [1, 0],
  [0, 1],
]
const place = (lng: number, lat: number, specialists: number) => ({
  key: "here",
  lng,
  lat,
  specialists,
  query: "Here",
})

describe("isInside", () => {
  it("tells points inside a polygon from those outside", () => {
    expect(isInside([0.2, 0.2], triangle)).toBe(true)
    expect(isInside([0.8, 0.8], triangle)).toBe(false)
    expect(isInside([2, 0.5], square)).toBe(false)
  })
})

describe("buildDotMap", () => {
  it("puts a dot in every cell whose middle is inside", () => {
    const square4 = buildDotMap(square, [], 0.25)
    expect([square4.columns, square4.rows]).toEqual([4, 4])
    expect(square4.dots).toHaveLength(16)

    // Cells (column, row) from the bottom left: column + row < 3
    expect(buildDotMap(triangle, [], 0.25).dots).toHaveLength(6)
  })

  it("darkens the dots where specialists work", () => {
    const { dots } = buildDotMap(square, [place(0.1, 0.9, 50)], 0.1)
    const at = (x: number, y: number) =>
      dots.find((dot) => dot.x === x && dot.y === y)?.level
    expect(at(0, 0)).toBe(2)
    expect(at(9, 9)).toBe(0)
  })

  it("keeps every dot light when nobody works anywhere", () => {
    const { dots } = buildDotMap(square, [place(0.5, 0.5, 0)], 0.25)
    expect(dots.every((dot) => dot.level === 0)).toBe(true)
  })

  it("shades around every place the same when no figures are known", () => {
    const unknown = (lng: number, lat: number) => ({
      key: `${lng},${lat}`,
      lng,
      lat,
      query: "",
    })
    const { dots } = buildDotMap(
      square,
      [unknown(0.125, 0.875), unknown(0.875, 0.125)],
      0.25
    )
    const at = (x: number, y: number) =>
      dots.find((dot) => dot.x === x && dot.y === y)?.level
    expect(at(0, 0)).toBe(2)
    expect(at(3, 3)).toBe(at(0, 0))
  })

  it("puts places on the dots' grid", () => {
    const { places } = buildDotMap(square, [place(0.125, 0.875, 1)], 0.25)
    expect(places[0]?.x).toBeCloseTo(0)
    expect(places[0]?.y).toBeCloseTo(0)
  })

  it("draws Lebanon with its places inside it", () => {
    const map = buildDotMap(LEBANON_OUTLINE, MAP_PLACES)
    expect(map.dots.length).toBeGreaterThan(250)
    for (const { lng, lat } of MAP_PLACES) {
      expect(isInside([lng, lat], LEBANON_OUTLINE)).toBe(true)
    }
  })
})

describe("isNear", () => {
  it("is true within the radius only", () => {
    expect(isNear({ x: 2, y: 0 }, { x: 0, y: 0 }, 2)).toBe(true)
    expect(isNear({ x: 2, y: 1 }, { x: 0, y: 0 }, 2)).toBe(false)
  })
})

describe("roundedTotal", () => {
  it("rounds down to tens", () => {
    expect(roundedTotal([place(0, 0, 224)])).toBe(220)
    expect(roundedTotal([place(0, 0, 7), place(0, 0, 5)])).toBe(12)
  })
})
