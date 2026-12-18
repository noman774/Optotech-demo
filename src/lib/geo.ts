import type { Place, RouteInfo } from "./types"

export type LatLng = [number, number]

export function haversineKm(a: LatLng, b: LatLng) {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b[0] - a[0])
  const dLng = toRad(b[1] - a[1])
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

/** Gentle curved line between two points – used until the road route loads. */
export function estimateRoute(from: Place, to: Place): RouteInfo {
  const a: LatLng = [from.lat, from.lng]
  const b: LatLng = [to.lat, to.lng]
  const n = 40
  const coords: LatLng[] = []
  const dx = b[1] - a[1]
  const dy = b[0] - a[0]
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const bend = Math.sin(t * Math.PI) * 0.08
    coords.push([a[0] + dy * t - dx * bend, a[1] + dx * t + dy * bend])
  }
  const km = haversineKm(a, b) * 1.25
  return { coords, distanceKm: round1(km), durationMin: Math.round((km / 55) * 60), source: "estimate" }
}

const round1 = (n: number) => Math.round(n * 10) / 10

/**
 * Road route. Production uses Google Directions API; the demo uses the free
 * OSRM service and falls back to an estimate when offline.
 */
export async function fetchRoute(from: Place, to: Place): Promise<RouteInfo> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=simplified&geometries=geojson`
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 6000)
    const res = await fetch(url, { signal: ctrl.signal })
    clearTimeout(timer)
    if (!res.ok) throw new Error("route")
    const data = await res.json()
    const r = data.routes?.[0]
    if (!r) throw new Error("no route")
    const coords: LatLng[] = r.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]])
    return { coords, distanceKm: round1(r.distance / 1000), durationMin: Math.round(r.duration / 60), source: "osrm" }
  } catch {
    return estimateRoute(from, to)
  }
}

/** Point at fraction t (0..1) along a polyline, plus heading in degrees. */
export function pointAlong(coords: LatLng[], t: number): { pos: LatLng; heading: number } {
  if (coords.length < 2) return { pos: coords[0] ?? [0, 0], heading: 0 }
  const clamped = Math.max(0, Math.min(1, t))
  const segs: number[] = []
  let total = 0
  for (let i = 1; i < coords.length; i++) {
    const d = haversineKm(coords[i - 1], coords[i])
    segs.push(d)
    total += d
  }
  let target = total * clamped
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const f = segs[i] === 0 ? 0 : Math.min(1, target / segs[i])
      const a = coords[i]
      const b = coords[i + 1]
      const heading = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
      return { pos: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], heading }
    }
    target -= segs[i]
  }
  return { pos: coords[coords.length - 1], heading: 0 }
}

export const googleMapsDirUrl = (from: Place | LatLng | null, to: Place) => {
  const dest = `${to.lat},${to.lng}`
  if (!from) return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`
  const o = Array.isArray(from) ? `${from[0]},${from[1]}` : `${from.lat},${from.lng}`
  return `https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${dest}&travelmode=driving`
}

export const fmtDuration = (min: number) => {
  if (min < 60) return `${Math.max(1, Math.round(min))} min`
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return m ? `${h} h ${m} min` : `${h} h`
}
