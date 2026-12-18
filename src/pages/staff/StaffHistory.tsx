import { format, isToday, isYesterday } from "date-fns"
import { CheckCircle2, Clock, History as HistoryIcon, Route, XCircle } from "lucide-react"
import { Link } from "react-router-dom"
import { useStaffCtx } from "@/components/staff/staff-context"
import { fmtTime } from "@/lib/format"
import type { Delivery } from "@/lib/types"
import { useApp } from "@/store/app-store"

const dayLabel = (d: Date) => (isToday(d) ? "Today" : isYesterday(d) ? "Yesterday" : format(d, "EEEE, d MMM"))

export default function StaffHistory() {
  const { staff } = useStaffCtx()
  const list = useApp((s) => s.deliveries)
    .filter((d) => d.staffId === staff.id && (d.status === "completed" || d.status === "cancelled"))
    .sort((a, b) => +new Date(b.completedAt ?? b.scheduledAt) - +new Date(a.completedAt ?? a.scheduledAt))

  const completed = list.filter((d) => d.status === "completed")
  const km = completed.reduce((s, d) => s + d.route.distanceKm, 0)
  const onTime = completed.filter((d) => {
    if (!d.completedAt) return false
    const allowed = new Date(d.scheduledAt).getTime() + (d.route.durationMin + 120) * 60_000
    return new Date(d.completedAt).getTime() <= allowed
  }).length
  const onTimePct = completed.length ? Math.round((onTime / completed.length) * 100) : 100

  const groups = new Map<string, Delivery[]>()
  list.forEach((d) => {
    const key = dayLabel(new Date(d.completedAt ?? d.scheduledAt))
    groups.set(key, [...(groups.get(key) ?? []), d])
  })

  return (
    <div className="space-y-6 px-4 pt-5">
      <h1 className="font-display text-2xl font-semibold text-navy">Delivery history</h1>
      <div className="bg-navy-radial grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-2xl text-white">
        {[
          { label: "Delivered", value: completed.length },
          { label: "km driven", value: Math.round(km).toLocaleString() },
          { label: "On time", value: `${onTimePct}%` },
        ].map((s) => (
          <div key={s.label} className="px-3 py-4 text-center">
            <div className="font-display text-2xl font-semibold">{s.value}</div>
            <div className="text-[11px] text-white/60">{s.label}</div>
          </div>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
          <HistoryIcon className="size-8 text-muted-foreground" />
          <div className="mt-3 font-medium">No past deliveries yet</div>
        </div>
      ) : (
        [...groups.entries()].map(([day, items]) => (
          <section key={day}>
            <h2 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{day}</h2>
            <div className="divide-y overflow-hidden rounded-2xl border bg-card">
              {items.map((d) => (
                <Link key={d.id} to={`/staff/delivery/${d.id}`} className="flex items-center gap-3 p-3.5 transition hover:bg-accent">
                  {d.status === "completed" ? <CheckCircle2 className="size-9 shrink-0 rounded-full bg-emerald-500/10 p-2 text-emerald-600" /> : <XCircle className="size-9 shrink-0 rounded-full bg-signal/10 p-2 text-signal" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-navy">{d.id}</span>
                      <span className="truncate text-muted-foreground">→ {d.dropoff.name}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Route className="size-3" />{d.route.distanceKm} km</span>
                      <span className="inline-flex items-center gap-1"><Clock className="size-3" />{fmtTime(d.completedAt ?? d.scheduledAt)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
