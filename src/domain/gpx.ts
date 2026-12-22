import type { PosterRoute } from './poster'
import { FEET_TO_METRES, formatClock, parseDecimal } from './raceState'

export type GpxError = 'malformed' | 'routeless'

export interface GpxDerivedRace {
  route: PosterRoute
  distanceMiles: number | null
  elevationGainFeet: number | null
  finishTime: string | null
  paceSecondsPerMile: number | null
}

export type GpxParseResult =
  | { ok: true; race: GpxDerivedRace }
  | { ok: false; error: GpxError }

interface GpxPoint {
  lat: number
  lon: number
  ele: number | null
  time: number | null
}

interface XY {
  x: number
  y: number
}

const EARTH_RADIUS_METRES = 6371008.8
const METRES_PER_MILE = 1609.344
const FRAME_LONG_SIDE = 1000
const FRAME_PADDING = 40
const MAX_PATH_POINTS = 600
const MIN_ROUTE_POINTS = 2

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

function parseNumber(raw: string | null): number | null {
  if (raw === null) return null
  return parseDecimal(raw)
}

function childText(node: Element, localName: string): string | null {
  const child = node.getElementsByTagNameNS('*', localName)[0]
  return child?.textContent ?? null
}

function hasParserError(doc: Document): boolean {
  return (
    doc.getElementsByTagName('parsererror').length > 0 ||
    doc.getElementsByTagNameNS('*', 'parsererror').length > 0
  )
}

function directChildren(node: Element, localName: string): Element[] {
  return Array.from(node.children).filter(
    (child) => child.localName.toLowerCase() === localName,
  )
}

function parsePointElements(nodes: Element[]): GpxPoint[] {
  const points: GpxPoint[] = []

  for (const node of nodes) {
    const lat = parseNumber(node.getAttribute('lat'))
    const lon = parseNumber(node.getAttribute('lon'))
    if (lat === null || lon === null) continue
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) continue

    const ele = parseNumber(childText(node, 'ele'))
    const timeText = childText(node, 'time')?.trim()
    const time = timeText ? Date.parse(timeText) : Number.NaN

    points.push({
      lat,
      lon,
      ele,
      time: Number.isFinite(time) ? time : null,
    })
  }

  return points
}

function collectPoints(doc: Document): GpxPoint[] {
  const track = doc.getElementsByTagNameNS('*', 'trk')[0]
  if (track) {
    const trackNodes: Element[] = []
    for (const segment of directChildren(track, 'trkseg')) {
      trackNodes.push(...directChildren(segment, 'trkpt'))
    }
    const trackPoints = parsePointElements(trackNodes)
    if (trackPoints.length >= MIN_ROUTE_POINTS) return trackPoints
  }

  const route = doc.getElementsByTagNameNS('*', 'rte')[0]
  if (route) {
    return parsePointElements(directChildren(route, 'rtept'))
  }
  return []
}

function haversineMetres(a: GpxPoint, b: GpxPoint): number {
  const dLat = toRadians(b.lat - a.lat)
  const dLon = toRadians(b.lon - a.lon)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)
  const sinLat = Math.sin(dLat / 2)
  const sinLon = Math.sin(dLon / 2)
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon
  return 2 * EARTH_RADIUS_METRES * Math.asin(Math.min(1, Math.sqrt(h)))
}

function routeDistanceMetres(points: GpxPoint[]): number {
  let total = 0
  for (let index = 1; index < points.length; index += 1) {
    total += haversineMetres(points[index - 1], points[index])
  }
  return total
}

function elevationGainFeet(points: GpxPoint[]): number | null {
  const elevations: number[] = []
  for (const point of points) {
    if (point.ele !== null) elevations.push(point.ele)
  }
  if (elevations.length < 2) return null

  let gainMetres = 0
  for (let index = 1; index < elevations.length; index += 1) {
    const delta = elevations[index] - elevations[index - 1]
    if (delta > 0) gainMetres += delta
  }
  return gainMetres / FEET_TO_METRES
}

function finishTime(points: GpxPoint[]): { text: string; seconds: number } | null {
  let earliest = Number.POSITIVE_INFINITY
  let latest = Number.NEGATIVE_INFINITY
  let count = 0

  for (const point of points) {
    if (point.time === null) continue
    count += 1
    if (point.time < earliest) earliest = point.time
    if (point.time > latest) latest = point.time
  }

  if (count < 2) return null
  const seconds = (latest - earliest) / 1000
  if (!(seconds > 0)) return null
  return { text: formatClock(seconds), seconds }
}

function distanceToSegment(point: XY, start: XY, end: XY): number {
  const dx = end.x - start.x
  const dy = end.y - start.y
  const lengthSquared = dx * dx + dy * dy
  if (lengthSquared === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y)
  }
  const t = Math.max(
    0,
    Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared),
  )
  const nearestX = start.x + t * dx
  const nearestY = start.y + t * dy
  return Math.hypot(point.x - nearestX, point.y - nearestY)
}

function simplify(points: XY[], tolerance: number): XY[] {
  if (points.length <= 2) return points

  const keep = new Uint8Array(points.length)
  keep[0] = 1
  keep[points.length - 1] = 1
  const stack: Array<[number, number]> = [[0, points.length - 1]]

  while (stack.length > 0) {
    const [start, end] = stack.pop()!
    let maxDistance = 0
    let farthest = -1
    for (let index = start + 1; index < end; index += 1) {
      const distance = distanceToSegment(points[index], points[start], points[end])
      if (distance > maxDistance) {
        maxDistance = distance
        farthest = index
      }
    }
    if (farthest !== -1 && maxDistance > tolerance) {
      keep[farthest] = 1
      stack.push([start, farthest], [farthest, end])
    }
  }

  return points.filter((_, index) => keep[index] === 1)
}

function limitPoints(points: XY[], maxPoints: number): XY[] {
  if (points.length <= maxPoints) return points
  const limited: XY[] = []
  const step = (points.length - 1) / (maxPoints - 1)
  let previousIndex = -1
  for (let index = 0; index < maxPoints; index += 1) {
    const sourceIndex = Math.min(points.length - 1, Math.round(index * step))
    if (sourceIndex !== previousIndex) {
      limited.push(points[sourceIndex])
      previousIndex = sourceIndex
    }
  }
  const last = points[points.length - 1]
  if (limited[limited.length - 1] !== last) limited.push(last)
  return limited
}

function formatCoord(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return String(rounded === 0 ? 0 : rounded)
}

function buildRoute(points: GpxPoint[]): PosterRoute | null {
  let minLat = Number.POSITIVE_INFINITY
  let maxLat = Number.NEGATIVE_INFINITY
  let minLon = Number.POSITIVE_INFINITY
  let maxLon = Number.NEGATIVE_INFINITY
  for (const point of points) {
    if (point.lat < minLat) minLat = point.lat
    if (point.lat > maxLat) maxLat = point.lat
    if (point.lon < minLon) minLon = point.lon
    if (point.lon > maxLon) maxLon = point.lon
  }

  const meanLat = (minLat + maxLat) / 2
  const lonScale = Math.max(Math.cos(toRadians(meanLat)), 1e-6)
  const projected: XY[] = points.map((point) => ({
    x: (point.lon - minLon) * lonScale,
    y: maxLat - point.lat,
  }))
  const spanX = (maxLon - minLon) * lonScale
  const spanY = maxLat - minLat
  const longestSpan = Math.max(spanX, spanY)
  if (!(longestSpan > 0)) return null

  const diagonal = Math.hypot(spanX, spanY)
  const simplified = limitPoints(
    simplify(projected, diagonal * 0.0012),
    MAX_PATH_POINTS,
  )
  const scale = (FRAME_LONG_SIDE - 2 * FRAME_PADDING) / longestSpan
  const width = Math.max(2 * FRAME_PADDING, Math.round(spanX * scale + 2 * FRAME_PADDING))
  const height = Math.max(2 * FRAME_PADDING, Math.round(spanY * scale + 2 * FRAME_PADDING))
  const framed = simplified.map((point) => ({
    x: point.x * scale + FRAME_PADDING,
    y: point.y * scale + FRAME_PADDING,
  }))

  const path = framed
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${formatCoord(point.x)} ${formatCoord(point.y)}`)
    .join(' ')

  return {
    viewBox: `0 0 ${width} ${height}`,
    path,
    start: { x: framed[0].x, y: framed[0].y },
  }
}

export function parseGpx(text: string): GpxParseResult {
  const source = text.replace(/^\uFEFF/, '')
  if (!source.trim()) return { ok: false, error: 'malformed' }

  const doc = new DOMParser().parseFromString(source, 'application/xml')
  if (hasParserError(doc)) return { ok: false, error: 'malformed' }

  const root = doc.documentElement
  if (!root || root.localName.toLowerCase() !== 'gpx') {
    return { ok: false, error: 'malformed' }
  }

  const points = collectPoints(doc)
  if (points.length < MIN_ROUTE_POINTS) {
    const trackOrRoute = Array.from(
      doc.getElementsByTagNameNS('*', 'trkpt'),
    ).length + Array.from(doc.getElementsByTagNameNS('*', 'rtept')).length
    return { ok: false, error: trackOrRoute === 0 ? 'routeless' : 'malformed' }
  }

  const route = buildRoute(points)
  if (!route) return { ok: false, error: 'malformed' }

  const distanceMetres = routeDistanceMetres(points)
  const distanceMiles = distanceMetres > 0 ? distanceMetres / METRES_PER_MILE : null
  const gainFeet = elevationGainFeet(points)
  const finish = finishTime(points)
  const paceSecondsPerMile =
    finish !== null && distanceMiles !== null && distanceMiles > 0
      ? finish.seconds / distanceMiles
      : null

  return {
    ok: true,
    race: {
      route,
      distanceMiles,
      elevationGainFeet: gainFeet,
      finishTime: finish?.text ?? null,
      paceSecondsPerMile,
    },
  }
}
