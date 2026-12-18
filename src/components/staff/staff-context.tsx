import { createContext, useContext } from "react"
import type { LatLng } from "@/lib/geo"
import type { Delivery, Staff } from "@/lib/types"

export interface StaffCtx {
  staff: Staff
  myLocation: LatLng
  locationSource: "gps" | "approximate"
  activeRide?: Delivery
}

export const StaffContext = createContext<StaffCtx | null>(null)

export function useStaffCtx() {
  const c = useContext(StaffContext)
  if (!c) throw new Error("useStaffCtx outside StaffLayout")
  return c
}

export const statusMeta: Record<Delivery["status"], { label: string; cls: string }> = {
  scheduled: { label: "Scheduled", cls: "bg-brand/10 text-brand" },
  in_progress: { label: "On the way", cls: "bg-emerald-500/12 text-emerald-700" },
  completed: { label: "Delivered", cls: "bg-slate-500/10 text-slate-600" },
  cancelled: { label: "Cancelled", cls: "bg-signal/10 text-signal" },
}

export const normalizePhone = (p: string) => {
  const d = p.replace(/\D/g, "")
  if (d.startsWith("92")) return d.slice(2)
  if (d.startsWith("0")) return d.slice(1)
  return d
}
