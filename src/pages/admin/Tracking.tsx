import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, Crosshair, Gauge, Info, LocateFixed, MapPin, MessageCircle, Phone, Radio, Route, SatelliteDish, Timer, Truck, WifiOff } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { EmptyState, WhatsAppBubble } from "@/components/admin/ops-shared"
import { avgSpeed, splitRoute } from "@/components/admin/ops-route"
import { PageHeader } from "@/components/admin/page-header"
import { MapView, type MapMarker, type MapRoute } from "@/components/common/map-view"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { fmtTime, initials, telLink, timeAgo, waLink } from "@/lib/format"
import { fmtDuration, type LatLng } from "@/lib/geo"
import { ridePosition, useNow } from "@/lib/ride"
import type { Delivery, Staff } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

interface Live {
  d: Delivery
  staff?: Staff
  pos: LatLng
  progress: number
  remainingKm: number
  remainingMin: number
  arrived: boolean
  speed: number
  done: LatLng[]
  rest: LatLng[]
}

export default function Tracking() {
  const deliveries = useApp((s) => s.deliveries)
  const staffList = useApp((s) => s.staff)
  const notifications = useApp((s) => s.notifications)
  const now = useNow(1000)
  const [params, setParams] = useSearchParams()
  const [selected, setSelected] = useState<string | null>(params.get("d"))
  const [follow, setFollow] = useState(false)

  useEffect(() => {
    const d = params.get("d")
    if (d) {
      setSelected(d)
      params.delete("d")
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const active = useMemo(() => deliveries.filter((d) => d.status === "in_progress"), [deliveries])
  const todayScheduled = useMemo(() => deliveries.filter((d) => d.status === "scheduled" && new Date(d.scheduledAt).toDateString() === new Date().toDateString()), [deliveries])
  const completedToday = useMemo(() => deliveries.filter((d) => d.status === "completed" && d.completedAt && new Date(d.completedAt).toDateString() === new Date().toDateString()).length, [deliveries])

  const live: Live[] = active.map((d) => {
    const r = ridePosition(d, now)
    const { done, rest } = splitRoute(d.route.coords, r.progress)
    const base = avgSpeed(d.route.distanceKm, d.route.durationMin) || 45
    const arrived = r.progress >= 1
    return {
      d,
      staff: staffList.find((s) => s.id === d.staffId),
      pos: r.pos,
      progress: r.progress,
      remainingKm: Math.round(Math.max(0, d.route.distanceKm * (1 - r.progress)) * 10) / 10,
      remainingMin: Math.max(0, d.route.durationMin * (1 - r.progress)),
      arrived,
      speed: arrived ? 0 : Math.max(8, Math.round(base + Math.sin(now / 4000 + d.id.length) * 7)),
      done,
      rest,
    }
  })

  const sel = live.find((l) => l.d.id === selected) ?? null
  useEffect(() => {
    if (selected && !active.some((d) => d.id === selected)) setFollow(false)
  }, [selected, active])

  const routes: MapRoute[] = [
    ...todayScheduled.map((d) => ({ id: `s-${d.id}`, coords: d.route.coords, color: "#64748b", dashed: true, weight: 4, opacity: 0.6 })),
    ...live.flatMap((l) => {
      const isSel = sel?.d.id === l.d.id
      const w = isSel ? 7 : 5
      return [
        { id: `r-${l.d.id}`, coords: l.rest, color: "#1E6FD9", weight: w, opacity: sel && !isSel ? 0.3 : 0.55 },
        { id: `d-${l.d.id}`, coords: l.done, color: "#E3262E", weight: w, opacity: sel && !isSel ? 0.4 : 1 },
      ]
    }),
  ]
  const markers: MapMarker[] = [
    ...todayScheduled.map((d) => ({ id: `sp-${d.id}`, kind: "base" as const, pos: [d.pickup.lat, d.pickup.lng] as LatLng, label: `${d.id} · scheduled ${fmtTime(d.scheduledAt)}` })),
    ...live.flatMap((l) => [
      { id: `a-${l.d.id}`, kind: "pickup" as const, pos: [l.d.pickup.lat, l.d.pickup.lng] as LatLng, label: `${l.d.id} pickup · ${l.d.pickup.name}` },
      { id: `b-${l.d.id}`, kind: "drop" as const, pos: [l.d.dropoff.lat, l.d.dropoff.lng] as LatLng, label: `${l.d.id} drop · ${l.d.dropoff.name}` },
      { id: `v-${l.d.id}`, kind: "vehicle" as const, pos: l.pos, label: `${l.staff?.name ?? "Staff"} · ${l.arrived ? "arrived" : `${l.speed} km/h`}`, photo: l.staff?.avatar, onClick: () => setSelected(l.d.id) },
    ]),
  ]

  const fitPts: LatLng[] = sel ? sel.d.route.coords : live.length ? live.flatMap((l) => l.d.route.coords) : todayScheduled.flatMap((d) => d.route.coords)
  const fitKey = sel ? `sel-${sel.d.id}` : `all-${live.map((l) => l.d.id).join(",")}-${todayScheduled.length}`
  const rideAlerts = notifications.filter((n) => n.kind === "ride").slice(0, 3)

  return (
    <div>
      <PageHeader
        title="Live tracking"
        description="See every staff member on the road right now, where they are on their route and when they'll arrive."
        actions={
          <Button asChild variant="outline" className="h-9">
            <Link to="/admin/deliveries">
              <Truck className="size-4" /> All deliveries
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-sm text-amber-900">
        <SatelliteDish className="mt-0.5 size-4 shrink-0" />
        <p>
          <span className="font-semibold">Live location requires the staff app to stay open with location on.</span> If a staff member closes the app or turns off location, tracking pauses and the ride is shown as <span className="font-semibold">“Signal lost”</span> until they reconnect.
        </p>
      </div>

      <div className="grid gap-4 lg:h-[calc(100svh-15rem)] lg:min-h-[560px] lg:grid-cols-[minmax(320px,380px)_1fr]">
        {/* Side panel */}
        <div className="order-2 flex min-h-0 flex-col gap-3 lg:order-1">
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: "On the road", v: live.length, c: "text-signal" },
              { l: "Scheduled today", v: todayScheduled.length, c: "text-brand" },
              { l: "Done today", v: completedToday, c: "text-emerald-600" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border bg-card px-3 py-2.5">
                <div className={cn("font-display text-2xl font-semibold", s.c)}>{s.v}</div>
                <div className="text-[11px] leading-tight text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>

          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
            {live.length === 0 ? (
              <EmptyState icon={Radio} title="No rides in progress" className="py-10">
                When a staff member taps <span className="font-medium text-navy">Start ride</span> in the staff app, they appear here live.
                <span className="mt-2 block rounded-lg bg-brand/5 p-2 text-xs">
                  Tip: open <span className="font-mono">/staff</span> in another tab (sign in as Asif Mehmood) and start <span className="font-mono">DLV-306</span>.
                </span>
              </EmptyState>
            ) : (
              live.map((l) => <RideCard key={l.d.id} live={l} selected={sel?.d.id === l.d.id} onSelect={() => setSelected(sel?.d.id === l.d.id ? null : l.d.id)} />)
            )}

            {todayScheduled.length ? (
              <div className="pt-2">
                <div className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Later today</div>
                {todayScheduled.map((d) => {
                  const st = staffList.find((s) => s.id === d.staffId)
                  return (
                    <div key={d.id} className="mb-2 flex items-center gap-3 rounded-lg border border-dashed bg-card p-2.5 text-sm">
                      <Avatar className="size-8">
                        <AvatarImage src={st?.avatar} className="object-cover" />
                        <AvatarFallback className="text-[10px]">{st ? initials(st.name) : "?"}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">
                          {d.pickup.name} → {d.dropoff.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {d.id} · {st?.name} · {fmtTime(d.scheduledAt)}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : null}
          </div>

          {rideAlerts.length ? (
            <div className="hidden rounded-xl border bg-card p-3 lg:block">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
                <MessageCircle className="size-3.5 text-whatsapp" /> Business WhatsApp alerts
              </div>
              <div className="space-y-1.5">
                {rideAlerts.map((n) => (
                  <div key={n.id} className="flex items-start justify-between gap-2 text-xs">
                    <span className="line-clamp-1">{n.title}</span>
                    <span className="shrink-0 text-muted-foreground">{timeAgo(n.at)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Map */}
        <div className="relative order-1 h-[58svh] min-h-[360px] lg:order-2 lg:h-full">
          <MapView className="h-full" markers={markers} routes={routes} fit={fitPts.length ? fitPts : undefined} fitKey={fitKey} follow={follow && sel ? sel.pos : undefined} center={[32.2, 73.3]} zoom={7} />

          <div className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium shadow">
            <span className="relative flex size-2">
              <span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-signal" />
              <span className="relative inline-flex size-2 rounded-full bg-signal" />
            </span>
            LIVE · updated {new Date(now).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit", second: "2-digit" })}
          </div>

          {sel ? (
            <div className="absolute top-3 right-3 z-10 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium shadow">
              <LocateFixed className="size-3.5 text-brand" /> Follow
              <Switch checked={follow} onCheckedChange={setFollow} className="scale-90" />
            </div>
          ) : null}

          <AnimatePresence>
            {sel ? (
              <motion.div key={sel.d.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="absolute inset-x-3 bottom-3 z-10 sm:right-auto sm:w-[380px]">
                <SelectedPanel live={sel} onClose={() => setSelected(null)} />
              </motion.div>
            ) : live.length > 1 ? (
              <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-1.5 rounded-full bg-navy/85 px-3 py-1.5 text-xs text-white shadow sm:flex">
                <Crosshair className="size-3.5" /> Tap a vehicle to focus it
              </div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function RideCard({ live: l, selected, onSelect }: { live: Live; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} className={cn("w-full rounded-xl border bg-card p-3 text-left transition hover:shadow-md", selected && "border-signal/50 ring-2 ring-signal/20")}>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Avatar className="size-11">
            <AvatarImage src={l.staff?.avatar} className="object-cover" />
            <AvatarFallback>{l.staff ? initials(l.staff.name) : "?"}</AvatarFallback>
          </Avatar>
          <span className={cn("absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full ring-2 ring-card", l.arrived ? "bg-amber-500" : "bg-signal")}>
            {l.arrived ? <WifiOff className="size-2.5 text-white" /> : <span className="size-1.5 animate-pulse rounded-full bg-white" />}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-medium text-navy">{l.staff?.name}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{l.d.id}</span>
          </div>
          <div className="flex items-center gap-1 truncate text-xs text-muted-foreground">
            {l.d.pickup.name} <ArrowRight className="size-3 shrink-0" /> {l.d.dropoff.name}
          </div>
        </div>
      </div>
      <div className="mt-3">
        <Progress value={l.progress * 100} className={cn("h-1.5", l.arrived ? "[&>div]:bg-amber-500" : "[&>div]:bg-signal")} />
        {l.arrived ? (
          <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700">
            <WifiOff className="size-3.5" /> Signal lost · Arrived at drop — awaiting confirmation
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-3 gap-1 text-xs">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Route className="size-3.5" /> <span className="font-medium text-navy tabular-nums">{l.remainingKm} km</span>
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Timer className="size-3.5" /> <span className="font-medium text-navy">{fmtDuration(l.remainingMin)}</span>
            </span>
            <span className="flex items-center justify-end gap-1 text-muted-foreground">
              <Gauge className="size-3.5" /> <span className="font-medium text-navy tabular-nums">{l.speed} km/h</span>
            </span>
          </div>
        )}
      </div>
    </button>
  )
}

function SelectedPanel({ live: l, onClose }: { live: Live; onClose: () => void }) {
  const notifications = useApp((s) => s.notifications)
  const eta = new Date(Date.now() + l.remainingMin * 60_000)
  const startMsg = notifications.find((n) => n.kind === "ride" && n.title.includes(l.d.id))
  const [showMsg, setShowMsg] = useState(false)
  return (
    <div className="max-h-[50svh] overflow-y-auto rounded-2xl border bg-white/97 p-4 shadow-xl backdrop-blur">
      <div className="flex items-start gap-3">
        <Avatar className="size-12">
          <AvatarImage src={l.staff?.avatar} className="object-cover" />
          <AvatarFallback>{l.staff ? initials(l.staff.name) : "?"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-display font-semibold text-navy">{l.staff?.name}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{l.d.id}</span>
          </div>
          <div className="text-xs text-muted-foreground">
            {l.staff?.vehicle} · {l.staff?.vehicleNo}
          </div>
          <div className={cn("mt-1 text-xs font-medium", l.arrived ? "text-amber-700" : "text-signal")}>{l.arrived ? "Signal lost · Arrived at drop — awaiting confirmation" : `Last update just now · ${l.speed} km/h`}</div>
        </div>
        <button type="button" onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground">
          Close
        </button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-2.5 text-center">
        <div>
          <div className="font-display text-lg font-semibold text-navy">{Math.round(l.progress * 100)}%</div>
          <div className="text-[10px] text-muted-foreground">complete</div>
        </div>
        <div>
          <div className="font-display text-lg font-semibold text-navy">{l.remainingKm}</div>
          <div className="text-[10px] text-muted-foreground">km left</div>
        </div>
        <div>
          <div className="font-display text-lg font-semibold text-navy">{l.arrived ? "—" : eta.toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" })}</div>
          <div className="text-[10px] text-muted-foreground">ETA</div>
        </div>
      </div>

      <div className="mt-3 space-y-1.5 text-sm">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">A</span>
          <span className="min-w-0">
            <span className="font-medium">{l.d.pickup.name}</span>
            {l.d.startedAt ? <span className="text-xs text-muted-foreground"> · left {fmtTime(l.d.startedAt)}</span> : null}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-signal text-[10px] font-bold text-white">B</span>
          <span className="min-w-0 font-medium">{l.d.dropoff.name}</span>
        </div>
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0" /> {l.d.items}
        </div>
      </div>

      <ol className="mt-3 space-y-2 border-l pl-4">
        {l.d.events.slice(-4).map((e, i) => (
          <li key={i} className="relative text-xs">
            <span className={cn("absolute top-1 -left-[21px] size-2.5 rounded-full ring-2 ring-white", e.kind === "start" ? "bg-signal" : e.kind === "notify" ? "bg-whatsapp" : e.kind === "pickup" ? "bg-amber-500" : "bg-brand")} />
            <span className="font-medium">{e.text}</span> <span className="text-muted-foreground">· {timeAgo(e.at)}</span>
          </li>
        ))}
      </ol>

      {startMsg ? (
        <div className="mt-3">
          <button type="button" onClick={() => setShowMsg((s) => !s)} className="flex items-center gap-1.5 text-xs font-medium text-brand hover:underline">
            <Info className="size-3.5" /> {showMsg ? "Hide" : "Show"} the WhatsApp alert you received
          </button>
          {showMsg ? <WhatsAppBubble to={startMsg.toName} body={startMsg.body} time={fmtTime(startMsg.at)} className="mt-2" /> : null}
        </div>
      ) : null}

      {l.staff ? (
        <div className="mt-3 flex gap-2">
          <Button asChild size="sm" variant="outline" className="h-8 flex-1">
            <a href={telLink(l.staff.phone)}>
              <Phone className="size-3.5" /> Call
            </a>
          </Button>
          <Button asChild size="sm" className="h-8 flex-1 bg-whatsapp text-white hover:bg-whatsapp/90">
            <a href={waLink(l.staff.phone, `Assalam-o-Alaikum ${l.staff.name.split(" ")[0]}, quick update on ${l.d.id}?`)} target="_blank" rel="noreferrer">
              <MessageCircle className="size-3.5" /> WhatsApp
            </a>
          </Button>
        </div>
      ) : null}
    </div>
  )
}
