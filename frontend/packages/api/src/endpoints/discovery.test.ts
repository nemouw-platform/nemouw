import { describe, expect, it } from "vitest"

import { searchQuery } from "./discovery"

describe("searchQuery", () => {
  it("is empty without filters", () => {
    expect(searchQuery({})).toBe("")
  })

  it("writes lists with commas and field filters in brackets", () => {
    const query = new URLSearchParams(
      searchQuery({
        search: "  speech  ",
        condition_ids: ["a", "b"],
        near: { lat: 33.9, lng: 35.5 },
        available_days: ["monday", "friday"],
        available_from: "09:00",
        filter: {
          gender: ["female"],
          session_price_min: { lte: 50 },
        },
        sort: ["-years_of_experience"],
        locale: "fr",
        page: 2,
      })
    )
    expect(Object.fromEntries(query)).toEqual({
      search: "speech",
      condition_ids: "a,b",
      lat: "33.9",
      lng: "35.5",
      available_days: "monday,friday",
      available_from: "09:00",
      "filter[gender]": "female",
      "filter[session_price_min][lte]": "50",
      sort: "-years_of_experience",
      locale: "fr",
      page: "2",
    })
  })

  it("leaves out empty text and empty lists", () => {
    expect(
      searchQuery({ search: " ", condition_ids: [], filter: { gender: [] } })
    ).toBe("")
  })
})
