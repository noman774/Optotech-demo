import { haversineKm, pointAlong, type LatLng } from "@/lib/geo"

/** Split a route into the travelled part and the remaining part at fraction t. */
export function splitRoute(coords: LatLng[], t: number): { done: LatLng[]; rest: LatLng[]; pos: LatLng } {
  if (coords.length < 2) return { done: coords, rest: coords, pos: coords[0] ?? [0, 0] }
  const { pos } = pointAlong(coords, t)
  const cum: number[] = [0]
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + haversineKm(coords[i - 1], coords[i]))
  const target = cum[cum.length - 1] * Math.max(0, Math.min(1, t))
  let i = 1
  while (i < cum.length && cum[i] < target) i++
  return { done: [...coords.slice(0, i), pos], rest: [pos, ...coords.slice(i)], pos }
}

/** Demo speed estimate from route distance / planned duration (km/h). */
export const avgSpeed = (distanceKm: number, durationMin: number) => (durationMin > 0 ? Math.round((distanceKm / durationMin) * 60) : 0)
