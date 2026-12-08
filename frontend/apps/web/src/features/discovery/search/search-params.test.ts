import { describe, expect, it } from "vitest"

import {
  activeFilterCount,
  changeFilters,
  filtersToApi,
  filtersToQuery,
  NO_FILTERS,
  readFilters,
} from "@/features/discovery/search/search-params"

const ID = "33a14ce9-5590-45e0-a4ed-6032563de6a1"

describe("readFilters", () => {
  it("has no filters for an empty URL", () => {
    expect(readFilters({})).toEqual(NO_FILTERS)
  })

  it("reads every filter", () => {
    expect(
      readFilters({
        q: " stutter ",
        location: "Beirut",
        near: "33.9,35.5",
        condition: `${ID},${ID}`,
        specialty: ID,
        days: "monday,friday",
        from: "09:00",
        to: "13:00",
        age: "6",
        lang: "ar,fr",
        gender: "female",
        maxPrice: "50",
        minYears: "5",
        sort: "distance",
        page: "3",
      })
    ).toEqual({
      q: "stutter",
      location: "Beirut",
      near: { lat: 33.9, lng: 35.5 },
      conditions: [ID],
      specialty: ID,
      days: ["monday", "friday"],
      from: "09:00",
      to: "13:00",
      age: 6,
      languages: ["ar", "fr"],
      gender: "female",
      maxPrice: 50,
      minYears: 5,
      sort: "distance",
      page: 3,
    })
  })

  it("drops what makes no sense", () => {
    expect(
      readFilters({
        near: "999,1",
        condition: "not-an-id",
        days: "someday",
        from: "25:00",
        age: "-1",
        lang: "de",
        gender: "other",
        maxPrice: "cheap",
        sort: "random",
        page: "0",
      })
    ).toEqual(NO_FILTERS)
  })

  it("drops an end time before the start, and distance without a point", () => {
    const filters = readFilters({
      from: "13:00",
      to: "09:00",
      sort: "distance",
    })
    expect(filters.from).toBe("13:00")
    expect(filters.to).toBeNull()
    expect(filters.sort).toBe("recommended")
  })
})

describe("filtersToQuery", () => {
  it("writes back what readFilters reads, leaving defaults out", () => {
    const query = { q: "speech", condition: ID, days: "monday", page: "2" }
    expect(filtersToQuery(readFilters(query))).toEqual(query)
    expect(filtersToQuery(NO_FILTERS)).toEqual({})
  })

  it("rounds the visitor's position", () => {
    expect(
      filtersToQuery({ ...NO_FILTERS, near: { lat: 33.89412, lng: 35.50178 } })
    ).toEqual({ near: "33.894,35.502" })
  })
})

describe("changeFilters", () => {
  it("starts again from the first page", () => {
    expect(
      changeFilters({ ...NO_FILTERS, page: 4 }, { gender: "male" })
    ).toMatchObject({ gender: "male", page: 1 })
  })
})

describe("activeFilterCount", () => {
  it("counts the narrowing filters, not the text or the order", () => {
    expect(activeFilterCount({ ...NO_FILTERS, q: "x", sort: "price" })).toBe(0)
    expect(
      activeFilterCount({
        ...NO_FILTERS,
        conditions: [ID],
        days: ["monday"],
        from: "09:00",
        gender: "female",
      })
    ).toBe(3)
  })
})

describe("filtersToApi", () => {
  it("asks the backend for the same search", () => {
    expect(
      filtersToApi(
        {
          ...NO_FILTERS,
          q: "speech",
          languages: ["ar"],
          maxPrice: 50,
          minYears: 3,
          sort: "experience",
          page: 2,
        },
        "fr"
      )
    ).toMatchObject({
      search: "speech",
      filter: {
        primary_language: ["ar"],
        session_price_min: { lte: 50 },
        years_of_experience: { gte: 3 },
      },
      sort: ["-years_of_experience", "recommended"],
      locale: "fr",
      page: 2,
    })
  })
})
