import { describe, expect, it } from "vitest"

import { toCatalogLinks } from "./catalog-links"

const specialties = [
  {
    id: "s2",
    label: "Speech therapy",
    label_fr: "Orthophonie",
    label_ar: "علاج النطق",
    description: "Talking and swallowing",
  },
  {
    id: "s1",
    label: "Occupational therapy",
    label_fr: "Ergothérapie",
    label_ar: "العلاج الانشغالي",
  },
  { id: "s3", label: "Retired", is_active: false },
  { label: "No id" },
]

describe("toCatalogLinks", () => {
  it("keeps active items with an id, A to Z", () => {
    const links = toCatalogLinks(specialties, "en", (specialty) => ({
      specialty,
    }))
    expect(links.map((link) => link.label)).toEqual([
      "Occupational therapy",
      "Speech therapy",
    ])
    expect(links[1]?.description).toBe("Talking and swallowing")
  })

  it("names them in the page's language", () => {
    const links = toCatalogLinks(specialties, "fr", (specialty) => ({
      specialty,
    }))
    expect(links.map((link) => link.label)).toEqual([
      "Ergothérapie",
      "Orthophonie",
    ])
  })

  it("links each to the search, narrowed to it", () => {
    const [specialty] = toCatalogLinks(specialties, "en", (id) => ({
      specialty: id,
    }))
    expect(specialty?.href).toEqual({
      pathname: "/specialists",
      query: { specialty: "s1" },
    })

    const [condition] = toCatalogLinks(specialties, "en", (id) => ({
      conditions: [id],
    }))
    expect(condition?.href.query).toEqual({ condition: "s1" })
  })
})
