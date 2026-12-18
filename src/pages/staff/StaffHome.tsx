import { isToday } from "date-fns"
import { ArrowRight, CalendarClock, CheckCircle2, ChevronRight, Navigation, Package, Phone, Route, Truck } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"
import { statusMeta, useStaffCtx } from "@/components/staff/staff-context"
import { Progress } from "@/components/ui/progress"
import { fmtDuration } from "@/lib/geo"
import { fmtTime, timeAgo } from "@/lib/format"
import { useRide } from "@/lib/ride"
import type { Delivery } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

export default function StaffHome() {
  const { staff, activeRide } = useStaffCtx()
  const all = useApp((s) => s.deliveries).filter((d) => d.staffId === staff.id)
  const upcoming = all.filter((d) => d.status === "scheduled").sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt))
  const doneToday = all.filter((d) => d.status === "completed" && d.completedAt && isToday(new Date(d.completedAt))).length

  return (
    <div className="space-y-6 px-4 pt-5">
      <div>
        <div className="text-sm text-muted-foreground">{greeting()},</div>
        <h1 className="font-display text-2xl font-semibold text-navy">{staff.name.split(" ")[0]} 👋</h1>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: "Assigned", value: upcoming.length, icon: CalendarClock, cls: "text-brand bg-brand/10" },
          { label: "In progress", value: activeRide ? 1 : 0, icon: Truck, cls: "text-emerald-700 bg-emerald-500/10" },
          { label: "Done today", value: doneToday, icon: CheckCircle2, cls: "text-signal bg-signal/10" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl border bg-card p-3">
            <span className={cn("flex size-8 items-center justify-center rounded-lg", s.cls)}><s.icon className="size-4" /></span>
            <div className="mt-2 font-display text-2xl font-semibold text-navy">{s.value}</div>
            <div className="text-[11px] text-muted-foreground">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {activeRide ? <ActiveRideCard d={activeRide} /> : null}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-navy">Next pickups</h2>
          <span className="text-xs text-muted-foreground">{upcoming.length} scheduled</span>
        </div>
        {upcoming.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand/10 text-brand"><Package className="size-6" /></span>
            <div className="mt-3 font-medium">No deliveries assigned</div>
            <p className="mt-1 text-sm text-muted-foreground">You'll get a WhatsApp message as soon as admin assigns you a new delivery.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
                <DeliveryCard d={d} />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function ActiveRideCard({ d }: { d: Delivery }) {
  const ride = useRide(d)
  if (!ride) return null
  return (
    <Link to={`/staff/delivery/${d.id}`} className="block">
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="bg-navy-radial relative overflow-hidden rounded-2xl p-4 text-white shadow-lg">
        <div className="bg-grid absolute inset-0 opacity-30" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-300">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> Active ride · {d.id}
            </span>
            <ArrowRight className="size-5 text-white/70" />
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="truncate">{d.pickup.name}</span>
            <ChevronRight className="size-4 shrink-0 text-white/50" />
            <span className="truncate font-semibold">{d.dropoff.name}</span>
          </div>
          <Progress value={ride.progress * 100} className="mt-3 h-2 bg-white/15 [&>div]:bg-signal" />
          <div className="mt-2 flex justify-between text-xs text-white/70">
            <span>{ride.arrived ? "Arrived at drop" : `${ride.remainingKm} km left`}</span>
            <span>{ride.arrived ? "Complete the delivery →" : `ETA ${fmtDuration(ride.remainingMin)}`}</span>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}

export function DeliveryCard({ d }: { d: Delivery }) {
  const s = statusMeta[d.status]
  return (
    <Link to={`/staff/delivery/${d.id}`} className="block rounded-2xl border bg-card p-4 shadow-xs transition active:scale-[0.99] hover:border-brand/40">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-semibold text-navy">{d.id}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", s.cls)}>{s.label}</span>
        </div>
        <div className="text-right text-xs">
          <div className="font-semibold text-navy">{fmtTime(d.scheduledAt)}</div>
          <div className="text-muted-foreground">{timeAgo(d.scheduledAt)}</div>
        </div>
      </div>
      <div className="mt-3 flex gap-3">
        <div className="flex flex-col items-center pt-1">
          <span className="flex size-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">A</span>
          <span className="my-1 w-px flex-1 border-l-2 border-dashed border-muted-foreground/30" />
          <span className="flex size-5 items-center justify-center rounded-full bg-signal text-[10px] font-bold text-white">B</span>
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <div className="truncate text-sm font-medium">{d.pickup.name}</div>
            <div className="truncate text-xs text-muted-foreground">{d.pickup.address}</div>
          </div>
          <div>
            <div className="truncate text-sm font-medium">{d.dropoff.name}</div>
            <div className="truncate text-xs text-muted-foreground">{d.dropoff.address}</div>
          </div>
        </div>
      </div>
      <div className="mt-3 line-clamp-1 rounded-lg bg-muted px-2.5 py-1.5 text-xs text-muted-foreground"><Package className="mr-1 inline size-3.5" />{d.items}</div>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><Route className="size-3.5" />{d.route.distanceKm} km</span>
        <span className="inline-flex items-center gap-1"><Navigation className="size-3.5" />{fmtDuration(d.route.durationMin)}</span>
        <span className="ml-auto inline-flex items-center gap-1 truncate"><Phone className="size-3.5" />{d.contactName}</span>
      </div>
    </Link>
  )
}
