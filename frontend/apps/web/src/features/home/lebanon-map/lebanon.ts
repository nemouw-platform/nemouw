import type { GeoPoint, MapPlace } from "./map-geometry"

/**
 * Lebanon's border as [longitude, latitude] corners, simplified from Natural
 * Earth's 1:10m countries (public domain): fine enough for a map of dots
 */
// prettier-ignore
export const LEBANON_OUTLINE: readonly GeoPoint[] = [
  [35.11, 33.09], [35.11, 33.11], [35.15, 33.14], [35.16, 33.18],
  [35.17, 33.17], [35.2, 33.22], [35.21, 33.25], [35.19, 33.28],
  [35.22, 33.31], [35.27, 33.46], [35.35, 33.51], [35.39, 33.65],
  [35.44, 33.71], [35.48, 33.82], [35.47, 33.9], [35.57, 33.91],
  [35.61, 33.99], [35.64, 34.0], [35.63, 34.04], [35.65, 34.12], [35.63, 34.2],
  [35.65, 34.22], [35.67, 34.31], [35.69, 34.33], [35.71, 34.32],
  [35.75, 34.39], [35.81, 34.41], [35.82, 34.43], [35.81, 34.46],
  [35.9, 34.48], [35.98, 34.54], [35.99, 34.6], [35.97, 34.65], [36.04, 34.63],
  [36.26, 34.63], [36.31, 34.69], [36.37, 34.63], [36.44, 34.63],
  [36.44, 34.6], [36.39, 34.6], [36.38, 34.55], [36.32, 34.51], [36.34, 34.49],
  [36.43, 34.49], [36.45, 34.46], [36.53, 34.42], [36.52, 34.35],
  [36.58, 34.3], [36.56, 34.26], [36.6, 34.2], [36.49, 34.09], [36.48, 34.05],
  [36.39, 34.04], [36.29, 33.95], [36.27, 33.91], [36.28, 33.9],
  [36.37, 33.86], [36.37, 33.84], [36.34, 33.82], [36.23, 33.85],
  [36.17, 33.83], [36.14, 33.85], [36.05, 33.82], [35.95, 33.71],
  [35.95, 33.67], [35.93, 33.66], [35.92, 33.64], [36.03, 33.6],
  [36.04, 33.57], [36.0, 33.54], [35.93, 33.53], [35.92, 33.46],
  [35.82, 33.41], [35.77, 33.34], [35.7, 33.32], [35.65, 33.28],
  [35.62, 33.27], [35.6, 33.24], [35.55, 33.28], [35.52, 33.22],
  [35.51, 33.15], [35.48, 33.09], [35.35, 33.06], [35.28, 33.1],
  [35.19, 33.08],
]

/** The places marked on the map; their names are Home.lebanon.places.<key> */
export const PLACE_KEYS = [
  "beirut",
  "tripoli",
  "jounieh",
  "byblos",
  "batroun",
  "halba",
  "zahle",
  "baalbek",
  "saida",
  "nabatieh",
  "tyre",
] as const

export type PlaceKey = (typeof PLACE_KEYS)[number]

/**
 * PLACEHOLDER figures, made up to show the map's design: replace them with
 * the number of verified specialists per place once the API gives it.
 * `query` is what the search's place filter gets (`?location=`).
 */
export const PLACEHOLDER_PLACES: readonly MapPlace<PlaceKey>[] = [
  { key: "beirut", lng: 35.502, lat: 33.894, specialists: 64, query: "Beirut" },
  {
    key: "tripoli",
    lng: 35.85,
    lat: 34.437,
    specialists: 31,
    query: "Tripoli",
  },
  {
    key: "jounieh",
    lng: 35.618,
    lat: 33.981,
    specialists: 23,
    query: "Jounieh",
  },
  { key: "byblos", lng: 35.652, lat: 34.123, specialists: 14, query: "Byblos" },
  {
    key: "batroun",
    lng: 35.658,
    lat: 34.255,
    specialists: 9,
    query: "Batroun",
  },
  { key: "halba", lng: 36.08, lat: 34.543, specialists: 6, query: "Halba" },
  { key: "zahle", lng: 35.902, lat: 33.846, specialists: 18, query: "Zahle" },
  {
    key: "baalbek",
    lng: 36.211,
    lat: 34.005,
    specialists: 11,
    query: "Baalbek",
  },
  { key: "saida", lng: 35.373, lat: 33.557, specialists: 21, query: "Saida" },
  {
    key: "nabatieh",
    lng: 35.484,
    lat: 33.377,
    specialists: 12,
    query: "Nabatieh",
  },
  { key: "tyre", lng: 35.204, lat: 33.271, specialists: 15, query: "Tyre" },
]
