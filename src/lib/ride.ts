import { useEffect, useState } from "react"
import { pointAlong, type LatLng } from "./geo"
import type { Delivery } from "./types"

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

/**
 * Demo GPS simulation: a started ride moves along its road route, finishing
 * in `simSeconds`. In production this is replaced by real GPS pings sent from
 * the staff phone every few seconds.
 */
export function rideProgress(d: Delivery, now: number) {
  if (d.status === "completed") return 1
  if (d.status !== "in_progress" || !d.startedAt) return 0
  return Math.min(1, (now - new Date(d.startedAt).getTime()) / 1000 / d.simSeconds)
}

export function ridePosition(d: Delivery, now: number): { pos: LatLng; heading: number; progress: number } {
  const progress = rideProgress(d, now)
  const { pos, heading } = pointAlong(d.route.coords, progress)
  return { pos, heading, progress }
}

export function useRide(d: Delivery | undefined) {
  const now = useNow(1000)
  if (!d) return null
  const r = ridePosition(d, now)
  const remainingKm = Math.max(0, d.route.distanceKm * (1 - r.progress))
  const remainingMin = Math.max(0, d.route.durationMin * (1 - r.progress))
  return { ...r, remainingKm: Math.round(remainingKm * 10) / 10, remainingMin, arrived: r.progress >= 1 }
}
