/** [longitude, latitude] */
export type GeoPoint = readonly [lng: number, lat: number]

/** A place marked on the map */
export interface MapPlace<K extends string = string> {
  key: K
  lng: number
  lat: number
  /**
   * How many specialists work there. Left out until the API gives it: the
   * map then shades every place the same and shows no figures.
   */
  specialists?: number
  /** What the search's place filter gets for it */
  query: string
}

/** How dark a dot is: 0 far from specialists, 2 where many work */
export type DotLevel = 0 | 1 | 2

/** A dot, on a grid one unit apart */
export interface MapDot {
  x: number
  y: number
  level: DotLevel
}

export interface DotMap<K extends string = string> {
  /** Columns and rows: the dots sit on whole numbers from 0 */
  columns: number
  rows: number
  dots: MapDot[]
  /** The places, on the same grid (between dots) */
  places: (MapPlace<K> & { x: number; y: number })[]
}

/** How far a place's specialists darken the dots around it, in dots */
const SPREAD = 2.5

/** Whether a point is inside a polygon (even-odd rule) */
export function isInside(
  [lng, lat]: GeoPoint,
  polygon: readonly GeoPoint[]
): boolean {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [x1, y1] = polygon[i] as GeoPoint
    const [x2, y2] = polygon[j] as GeoPoint
    if (
      y1 > lat !== y2 > lat &&
      lng < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1
    ) {
      inside = !inside
    }
  }
  return inside
}

/**
 * A map of dots, one per grid cell whose middle is inside the outline. Cells
 * are `step` degrees of latitude tall and as wide on the ground. Dots are
 * darker where more specialists work nearby.
 */
export function buildDotMap<K extends string>(
  outline: readonly GeoPoint[],
  places: readonly MapPlace<K>[],
  step = 0.05
): DotMap<K> {
  const lngs = outline.map(([lng]) => lng)
  const lats = outline.map(([, lat]) => lat)
  const west = Math.min(...lngs)
  const east = Math.max(...lngs)
  const south = Math.min(...lats)
  const north = Math.max(...lats)
  // A degree of longitude is shorter than one of latitude, away from the equator
  const squash = Math.cos((((north + south) / 2) * Math.PI) / 180)
  const columns = Math.round(((east - west) * squash) / step)
  const rows = Math.round((north - south) / step)

  const placed = places.map((place) => ({
    ...place,
    x: ((place.lng - west) * squash) / step - 0.5,
    y: (north - place.lat) / step - 0.5,
  }))

  const cells: { x: number; y: number; heat: number }[] = []
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const lng = west + ((x + 0.5) * step) / squash
      const lat = north - (y + 0.5) * step
      if (!isInside([lng, lat], outline)) continue
      const heat = placed.reduce(
        (sum, place) =>
          sum +
          (place.specialists ?? 1) *
            Math.exp(
              -((x - place.x) ** 2 + (y - place.y) ** 2) / (2 * SPREAD ** 2)
            ),
        0
      )
      cells.push({ x, y, heat })
    }
  }

  const hottest = Math.max(0, ...cells.map((cell) => cell.heat))
  const dots = cells.map(({ x, y, heat }) => {
    const share = hottest > 0 ? heat / hottest : 0
    const level: DotLevel = share >= 0.4 ? 2 : share >= 0.12 ? 1 : 0
    return { x, y, level }
  })

  return { columns, rows, dots, places: placed }
}

/** Whether a dot is within `radius` dots of a place */
export function isNear(
  dot: { x: number; y: number },
  place: { x: number; y: number },
  radius = 2.6
): boolean {
  return (dot.x - place.x) ** 2 + (dot.y - place.y) ** 2 <= radius ** 2
}

/** The figure to show for a total: rounded down to tens ("220+") */
export function roundedTotal(places: readonly MapPlace[]): number {
  const total = places.reduce((sum, place) => sum + (place.specialists ?? 0), 0)
  return total >= 20 ? Math.floor(total / 10) * 10 : total
}
