import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, CalendarIcon, CheckCircle2, Clock, ExternalLink, FileText, Loader2, MapPin, MessageCircle, MoreHorizontal, Navigation, PackageCheck, Phone, Plus, Radio, Route, Search, Timer, Truck, XCircle } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { DeliveryStatusBadge, EmptyState, StaffStatusBadge, WhatsAppBubble } from "@/components/admin/ops-shared"
import { splitRoute } from "@/components/admin/ops-route"
import { PageHeader } from "@/components/admin/page-header"
import { MapView, type MapMarker, type MapRoute } from "@/components/common/map-view"
import { PlaceAutocomplete } from "@/components/common/place-autocomplete"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { PLACES, placeById } from "@/data/places"
import { UNIT_LABEL } from "@/data/products"
import { fmtDateTime, fmtTime, initials, telLink, timeAgo, waLink } from "@/lib/format"
import { fetchRoute, fmtDuration, googleMapsDirUrl } from "@/lib/geo"
import { useRide } from "@/lib/ride"
import type { Delivery, DeliveryStatus, RouteInfo } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

type TabId = DeliveryStatus | "all"
const TABS: { id: TabId; label: string }[] = [
  { id: "scheduled", label: "Scheduled" },
  { id: "in_progress", label: "In progress" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "all", label: "All" },
]

export default function Deliveries() {
  const deliveries = useApp((s) => s.deliveries)
  const staff = useApp((s) => s.staff)
  const cancelDelivery = useApp((s) => s.cancelDelivery)
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<TabId>(() => (deliveries.some((d) => d.status === "in_progress") ? "in_progress" : "scheduled"))
  const [q, setQ] = useState("")
  const [newOpen, setNewOpen] = useState(false)
  const [prefill, setPrefill] = useState<{ quote?: string; staff?: string }>({})
  const [viewId, setViewId] = useState<string | null>(null)
  const [toCancel, setToCancel] = useState<Delivery | null>(null)

  useEffect(() => {
    let changed = false
    if (params.get("new") === "1") {
      setPrefill({ quote: params.get("quote") ?? undefined, staff: params.get("staff") ?? undefined })
      setNewOpen(true)
      ;["new", "quote", "staff"].forEach((k) => params.delete(k))
      changed = true
    }
    const v = params.get("view")
    if (v) {
      setViewId(v)
      params.delete("view")
      changed = true
    }
    if (changed) setParams(params, { replace: true })
  }, [params, setParams])

  const counts = useMemo(() => {
    const c: Record<TabId, number> = { scheduled: 0, in_progress: 0, completed: 0, cancelled: 0, all: deliveries.length }
    deliveries.forEach((d) => c[d.status]++)
    return c
  }, [deliveries])

  const list = useMemo(() => {
    const s = q.toLowerCase()
    return deliveries
      .filter((d) => tab === "all" || d.status === tab)
      .filter((d) => !s || `${d.id} ${d.pickup.name} ${d.dropoff.name} ${d.contactName} ${d.items} ${staff.find((x) => x.id === d.staffId)?.name ?? ""}`.toLowerCase().includes(s))
      .sort((a, b) => (tab === "completed" || tab === "all" ? b.scheduledAt.localeCompare(a.scheduledAt) : a.scheduledAt.localeCompare(b.scheduledAt)))
  }, [deliveries, staff, tab, q])

  const viewing = deliveries.find((d) => d.id === viewId) ?? null

  return (
    <div>
      <PageHeader
        title="Deliveries"
        description="Assign orders to staff, plan the route and follow every consignment until it is delivered."
        actions={
          <>
            <Button asChild variant="outline" className="h-9">
              <Link to="/admin/tracking">
                <Radio className="size-4 text-signal" /> Live tracking
              </Link>
            </Button>
            <Button
              className="h-9 px-3.5"
              onClick={() => {
                setPrefill({})
                setNewOpen(true)
              }}
            >
              <Plus className="size-4" /> New delivery
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)}>
          <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
            <TabsList className="w-max">
              {TABS.map((t) => (
                <TabsTrigger key={t.id} value={t.id} className="gap-1.5 px-3">
                  {t.id === "in_progress" && counts.in_progress > 0 ? <span className="size-1.5 animate-pulse rounded-full bg-signal" /> : null}
                  {t.label}
                  <span className="rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground tabular-nums">{counts[t.id]}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
        <div className="relative lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ID, place, staff or client" className="h-9 pl-9" />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Truck} title={q ? "No deliveries match your search" : "Nothing here"}>
          {tab === "in_progress" ? "No rides are active right now. When a staff member starts a ride, it shows here and on the live map." : "Create a delivery to assign it to a staff member."}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {list.map((d) => (
              <motion.div key={d.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <DeliveryRow delivery={d} onOpen={() => setViewId(d.id)} onCancel={() => setToCancel(d)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <NewDeliveryDialog open={newOpen} onOpenChange={setNewOpen} prefill={prefill} onCreated={(id) => setTab(deliveries.find((d) => d.id === id)?.status ?? "scheduled")} />
      <DeliveryDetailSheet delivery={viewing} onClose={() => setViewId(null)} onCancel={(d) => setToCancel(d)} />

      <AlertDialog open={!!toCancel} onOpenChange={(o) => !o && setToCancel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel {toCancel?.id}?</AlertDialogTitle>
            <AlertDialogDescription>The staff member is told on WhatsApp that this delivery is cancelled{toCancel?.status === "in_progress" ? " and live tracking stops" : ""}. This can't be undone, but you can create a new delivery any time.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep delivery</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (!toCancel) return
                const st = staff.find((x) => x.id === toCancel.staffId)
                cancelDelivery(toCancel.id)
                useApp.getState().notify({ channel: "whatsapp", to: st?.phone ?? "", toName: st?.name ?? "Staff", title: `Cancelled ${toCancel.id}`, body: `❌ Delivery ${toCancel.id} (${toCancel.pickup.name} → ${toCancel.dropoff.name}) has been cancelled by Admin.`, kind: "dispatch" })
                toast.success(`${toCancel.id} cancelled`, { description: `${st?.name ?? "Staff"} has been notified on WhatsApp.` })
                setToCancel(null)
              }}
            >
              Cancel delivery
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function DeliveryRow({ delivery: d, onOpen, onCancel }: { delivery: Delivery; onOpen: () => void; onCancel: () => void }) {
  const staff = useApp((s) => s.staff.find((x) => x.id === d.staffId))
  const ride = useRide(d)
  const navigate = useNavigate()
  const active = d.status === "in_progress"
  return (
    <div className={cn("group rounded-xl border bg-card p-4 shadow-xs transition hover:shadow-md", active && "border-signal/30 ring-1 ring-signal/10")}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <button type="button" onClick={onOpen} className="flex min-w-0 items-center gap-3 text-left md:w-56">
          <Avatar className="size-11">
            <AvatarImage src={staff?.avatar} className="object-cover" />
            <AvatarFallback className="bg-brand/10 text-brand">{staff ? initials(staff.name) : "?"}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-navy">{d.id}</span>
              {d.quoteId ? <span className="rounded bg-secondary px-1.5 text-[10px] font-medium text-secondary-foreground">{d.quoteId}</span> : null}
            </div>
            <div className="truncate font-medium text-navy">{staff?.name ?? "Unassigned"}</div>
            <div className="truncate text-xs text-muted-foreground">{staff ? `${staff.vehicle} · ${staff.vehicleNo}` : ""}</div>
          </div>
        </button>

        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <div className="flex items-center gap-2 text-sm">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">A</span>
            <span className="truncate font-medium">{d.pickup.name}</span>
            <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-signal text-[10px] font-bold text-white">B</span>
            <span className="truncate font-medium">{d.dropoff.name}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarIcon className="size-3.5" /> {fmtDateTime(d.scheduledAt)}
            </span>
            <span className="flex items-center gap-1">
              <Route className="size-3.5" /> {d.route.distanceKm} km
            </span>
            <span className="flex items-center gap-1">
              <Timer className="size-3.5" /> {fmtDuration(d.route.durationMin)}
            </span>
            <span className="hidden truncate sm:inline">📦 {d.items}</span>
          </div>
          {active && ride ? (
            <div className="mt-3 flex items-center gap-3">
              <Progress value={ride.progress * 100} className="h-1.5 flex-1 [&>div]:bg-signal" />
              <span className="shrink-0 text-xs font-medium text-signal tabular-nums">{ride.arrived ? "Arrived at drop" : `${Math.round(ride.progress * 100)}% · ${ride.remainingKm} km left`}</span>
            </div>
          ) : null}
        </button>

        <div className="flex items-center justify-between gap-2 md:justify-end">
          <DeliveryStatusBadge status={d.status} />
          <div className="flex items-center gap-1">
            {active ? (
              <Button size="sm" className="h-8 bg-signal hover:bg-signal/90" onClick={() => navigate(`/admin/tracking?d=${d.id}`)}>
                <Radio className="size-3.5" /> Track live
              </Button>
            ) : (
              <Button size="sm" variant="outline" className="h-8" onClick={onOpen}>
                Details
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Delivery actions">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onOpen}>
                  <FileText className="size-4" /> Details
                </DropdownMenuItem>
                {active ? (
                  <DropdownMenuItem onClick={() => navigate(`/admin/tracking?d=${d.id}`)}>
                    <Radio className="size-4" /> Track live
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem asChild>
                  <a href={googleMapsDirUrl(d.pickup, d.dropoff)} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" /> Open in Google Maps
                  </a>
                </DropdownMenuItem>
                {staff ? (
                  <DropdownMenuItem asChild>
                    <a href={waLink(staff.phone, `Assalam-o-Alaikum ${staff.name.split(" ")[0]}, regarding delivery ${d.id}…`)} target="_blank" rel="noreferrer">
                      <MessageCircle className="size-4" /> WhatsApp staff
                    </a>
                  </DropdownMenuItem>
                ) : null}
                {d.status === "scheduled" || d.status === "in_progress" ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={onCancel}>
                      <XCircle className="size-4" /> Cancel delivery
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  )
}

function DeliveryDetailSheet({ delivery: d, onClose, onCancel }: { delivery: Delivery | null; onClose: () => void; onCancel: (d: Delivery) => void }) {
  const staff = useApp((s) => (d ? s.staff.find((x) => x.id === d.staffId) : undefined))
  const notifications = useApp((s) => s.notifications)
  const ride = useRide(d ?? undefined)
  const navigate = useNavigate()
  if (!d)
    return (
      <Sheet open={false}>
        <SheetContent />
      </Sheet>
    )
  const msg = notifications.find((n) => n.kind === "dispatch" && n.title.includes(d.id))
  const split = splitRoute(d.route.coords, ride?.progress ?? 0)
  const routes: MapRoute[] =
    d.status === "in_progress"
      ? [
          { id: "rest", coords: split.rest, color: "#1E6FD9", opacity: 0.45 },
          { id: "done", coords: split.done, color: "#E3262E" },
        ]
      : [{ id: "r", coords: d.route.coords, color: d.status === "completed" ? "#10b981" : "#1E6FD9", dashed: d.status === "cancelled" }]
  const markers: MapMarker[] = [
    { id: "a", kind: "pickup", pos: [d.pickup.lat, d.pickup.lng], label: d.pickup.name },
    { id: "b", kind: "drop", pos: [d.dropoff.lat, d.dropoff.lng], label: d.dropoff.name },
  ]
  if (d.status === "in_progress" && ride) markers.push({ id: "v", kind: "vehicle", pos: ride.pos, label: staff?.name, photo: staff?.avatar })

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b">
          <div className="flex items-center gap-2">
            <SheetTitle className="font-mono text-lg">{d.id}</SheetTitle>
            <DeliveryStatusBadge status={d.status} />
          </div>
          <SheetDescription>
            {d.pickup.name} → {d.dropoff.name} · {d.route.distanceKm} km · {fmtDuration(d.route.durationMin)}
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-5 p-4">
          <MapView className="h-64" markers={markers} routes={routes} fit={d.route.coords} fitKey={d.id} />

          {d.status === "in_progress" && ride ? (
            <div className="rounded-xl border border-signal/20 bg-signal/5 p-3">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 font-medium text-signal">
                  <span className="size-2 animate-pulse rounded-full bg-signal" /> {ride.arrived ? "Arrived at drop — awaiting confirmation" : "On the way"}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {ride.remainingKm} km · {fmtDuration(ride.remainingMin)} left
                </span>
              </div>
              <Progress value={ride.progress * 100} className="h-1.5 [&>div]:bg-signal" />
              <Button size="sm" className="mt-3 h-8 w-full bg-signal hover:bg-signal/90" onClick={() => navigate(`/admin/tracking?d=${d.id}`)}>
                <Radio className="size-3.5" /> Open live tracking
              </Button>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border p-3">
              <div className="mb-2 text-xs font-medium text-muted-foreground uppercase">Assigned to</div>
              <div className="flex items-center gap-3">
                <Avatar className="size-10">
                  <AvatarImage src={staff?.avatar} className="object-cover" />
                  <AvatarFallback>{staff ? initials(staff.name) : "?"}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="truncate font-medium text-navy">{staff?.name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {staff?.vehicle} · {staff?.vehicleNo}
                  </div>
                </div>
              </div>
              {staff ? (
                <div className="mt-3 flex gap-2">
                  <Button asChild size="sm" variant="outline" className="h-8 flex-1">
                    <a href={waLink(staff.phone)} target="_blank" rel="noreferrer">
                      <MessageCircle className="size-3.5 text-whatsapp" /> WhatsApp
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="h-8 flex-1">
                    <a href={telLink(staff.phone)}>
                      <Phone className="size-3.5" /> Call
                    </a>
                  </Button>
                </div>
              ) : null}
            </div>
            <div className="rounded-xl border p-3">
              <div className="mb-2 text-xs font-medium text-muted-foreground uppercase">Delivery contact</div>
              <div className="font-medium text-navy">{d.contactName}</div>
              <div className="text-sm text-muted-foreground">{d.contactPhone}</div>
              <div className="mt-3 flex gap-2">
                <Button asChild size="sm" variant="outline" className="h-8 flex-1">
                  <a href={waLink(d.contactPhone)} target="_blank" rel="noreferrer">
                    <MessageCircle className="size-3.5 text-whatsapp" /> WhatsApp
                  </a>
                </Button>
                <Button asChild size="sm" variant="outline" className="h-8 flex-1">
                  <a href={telLink(d.contactPhone)}>
                    <Phone className="size-3.5" /> Call
                  </a>
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border">
            {[
              ["Scheduled", fmtDateTime(d.scheduledAt)],
              ["Pickup", `${d.pickup.name}, ${d.pickup.address}`],
              ["Drop-off", `${d.dropoff.name}, ${d.dropoff.address}`],
              ["Goods", d.items],
              ...(d.notes ? [["Notes", d.notes]] : []),
              ...(d.quoteId ? [["Quote", d.quoteId]] : []),
              ["Route", `${d.route.distanceKm} km · ${fmtDuration(d.route.durationMin)} · ${d.route.source === "osrm" ? "road route" : "estimated"}`],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-4 border-b px-3 py-2.5 text-sm last:border-0">
                <span className="w-24 shrink-0 text-muted-foreground">{k}</span>
                <span className="min-w-0 font-medium break-words text-navy">{v}</span>
              </div>
            ))}
          </div>

          <div>
            <div className="mb-3 font-display font-semibold text-navy">Timeline</div>
            <ol className="relative space-y-4 border-l pl-5">
              {d.events.map((e, i) => (
                <li key={i} className="relative">
                  <span className={cn("absolute top-1 -left-[26px] size-3 rounded-full ring-4 ring-background", e.kind === "complete" ? "bg-emerald-500" : e.kind === "start" ? "bg-signal" : e.kind === "cancel" ? "bg-slate-400" : e.kind === "notify" ? "bg-whatsapp" : "bg-brand")} />
                  <div className="text-sm font-medium">{e.text}</div>
                  <div className="text-xs text-muted-foreground">
                    {fmtDateTime(e.at)} · {timeAgo(e.at)}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {msg ? (
            <div>
              <div className="mb-2 font-display font-semibold text-navy">WhatsApp sent to staff</div>
              <WhatsAppBubble to={msg.toName} body={msg.body} time={fmtTime(msg.at)} />
            </div>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="outline" className="h-9 flex-1">
              <a href={googleMapsDirUrl(d.pickup, d.dropoff)} target="_blank" rel="noreferrer">
                <Navigation className="size-4" /> Open in Google Maps
              </a>
            </Button>
            {d.status === "scheduled" || d.status === "in_progress" ? (
              <Button variant="destructive" className="h-9 flex-1" onClick={() => onCancel(d)}>
                <XCircle className="size-4" /> Cancel delivery
              </Button>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

/* ------------------------------------------------------------------ */
/* New delivery                                                       */
/* ------------------------------------------------------------------ */

const isPkMobile = (v: string) => /^(\+92|0092|0)3\d{9}$/.test(v.replace(/[\s-]/g, ""))
const placeSchema = z.object({ id: z.string().optional(), name: z.string(), address: z.string(), lat: z.number(), lng: z.number() })

const schema = z
  .object({
    staffId: z.string().min(1, "Choose who will deliver"),
    pickup: placeSchema.nullable(),
    dropoff: placeSchema.nullable(),
    date: z.date({ error: "Choose a date" }),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
    contactName: z.string().trim().min(2, "Who receives the goods?"),
    contactPhone: z.string().trim().refine(isPkMobile, "Use a Pakistani mobile number, e.g. +92 300 1234567"),
    items: z.string().trim().min(3, "Describe what is being delivered"),
    notes: z.string().optional(),
    quoteId: z.string(),
  })
  .superRefine((v, ctx) => {
    if (!v.pickup) ctx.addIssue({ code: "custom", path: ["pickup"], message: "Choose the pickup point" })
    if (!v.dropoff) ctx.addIssue({ code: "custom", path: ["dropoff"], message: "Choose the delivery point" })
    if (v.pickup && v.dropoff && v.pickup.lat === v.dropoff.lat && v.pickup.lng === v.dropoff.lng) ctx.addIssue({ code: "custom", path: ["dropoff"], message: "Pickup and delivery can't be the same place" })
  })
type FormInput = z.input<typeof schema>
type FormValues = z.output<typeof schema>

const TIMES = Array.from({ length: 30 }, (_, i) => {
  const h = 6 + Math.floor(i / 2)
  const m = i % 2 ? "30" : "00"
  return `${String(h).padStart(2, "0")}:${m}`
})

function NewDeliveryDialog({ open, onOpenChange, prefill, onCreated }: { open: boolean; onOpenChange: (o: boolean) => void; prefill: { quote?: string; staff?: string }; onCreated: (id: string) => void }) {
  const staff = useApp((s) => s.staff)
  const quotes = useApp((s) => s.quotes)
  const clients = useApp((s) => s.clients)
  const products = useApp((s) => s.products)
  const createDelivery = useApp((s) => s.createDelivery)
  const navigate = useNavigate()

  const { control, register, handleSubmit, reset, setValue, formState } = useForm<FormInput, unknown, FormValues>({ resolver: zodResolver(schema) })
  const errs = formState.errors
  const pickup = useWatch({ control, name: "pickup" })
  const dropoff = useWatch({ control, name: "dropoff" })
  const date = useWatch({ control, name: "date" })
  const time = useWatch({ control, name: "time" })
  const staffId = useWatch({ control, name: "staffId" })

  const [route, setRoute] = useState<RouteInfo | null>(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const reqRef = useRef(0)
  const [created, setCreated] = useState<{ id: string; staffName: string; body: string } | null>(null)

  const quoteToItems = (qid: string) => {
    const quote = quotes.find((q) => q.id === qid)
    if (!quote) return ""
    return quote.items.map((i) => `${i.qty} ${UNIT_LABEL[i.unit]} ${products.find((p) => p.id === i.productId)?.name ?? i.productId}${i.variant ? ` ${i.variant}` : ""}`).join(", ")
  }

  const applyQuote = (qid: string) => {
    const quote = quotes.find((q) => q.id === qid)
    if (!quote) return
    const client = clients.find((c) => c.id === quote.clientId)
    if (client) {
      setValue("contactName", client.name, { shouldValidate: formState.isSubmitted })
      setValue("contactPhone", client.phone, { shouldValidate: formState.isSubmitted })
      const city = (quote.deliveryCity || client.city || "").toLowerCase()
      const addr = client.address.toLowerCase()
      const match = PLACES.find((p) => !p.name.startsWith("OptoTech") && addr.includes(p.name.toLowerCase())) ?? PLACES.find((p) => !p.name.startsWith("OptoTech") && city && p.address.toLowerCase().includes(city))
      if (match) setValue("dropoff", match, { shouldValidate: formState.isSubmitted })
    }
    setValue("items", quoteToItems(qid), { shouldValidate: formState.isSubmitted })
  }

  useEffect(() => {
    if (!open) return
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const firstAvailable = staff.find((s) => s.status === "available")?.id ?? ""
    reset({
      staffId: prefill.staff && staff.some((s) => s.id === prefill.staff && s.status !== "off_duty") ? prefill.staff : firstAvailable,
      pickup: placeById("p-factory"),
      dropoff: null,
      date: tomorrow,
      time: "10:00",
      contactName: "",
      contactPhone: "",
      items: "",
      notes: "",
      quoteId: prefill.quote ?? "none",
    })
    setRoute(null)
    setCreated(null)
    if (prefill.quote) setTimeout(() => applyQuote(prefill.quote!), 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!pickup || !dropoff) {
      setRoute(null)
      return
    }
    const req = ++reqRef.current
    setRouteLoading(true)
    fetchRoute(pickup, dropoff).then((r) => {
      if (req !== reqRef.current) return
      setRoute(r)
      setRouteLoading(false)
    })
  }, [pickup?.lat, pickup?.lng, dropoff?.lat, dropoff?.lng]) // eslint-disable-line react-hooks/exhaustive-deps

  const scheduled = useMemo(() => {
    if (!date || !time) return null
    const [h, m] = time.split(":").map(Number)
    const d = new Date(date)
    d.setHours(h, m, 0, 0)
    return d
  }, [date, time])
  const eta = scheduled && route ? new Date(scheduled.getTime() + route.durationMin * 60_000) : null
  const selectedStaff = staff.find((s) => s.id === staffId)

  const submit = (v: FormValues) => {
    if (!route) {
      toast.error("Route is still loading — try again in a second")
      return
    }
    const quote = v.quoteId !== "none" ? quotes.find((q) => q.id === v.quoteId) : undefined
    const del = createDelivery({
      staffId: v.staffId,
      pickup: v.pickup!,
      dropoff: v.dropoff!,
      scheduledAt: scheduled!.toISOString(),
      contactName: v.contactName.trim(),
      contactPhone: v.contactPhone.trim(),
      items: v.items.trim(),
      notes: v.notes?.trim() || undefined,
      quoteId: quote?.id,
      clientId: quote?.clientId,
      route,
    })
    const st = staff.find((s) => s.id === v.staffId)
    const body = useApp.getState().notifications.find((n) => n.title.includes(del.id))?.body ?? ""
    toast.success(`Delivery ${del.id} scheduled`, { description: `WhatsApp sent to ${st?.name}` })
    setCreated({ id: del.id, staffName: st?.name ?? "Staff", body })
    onCreated(del.id)
  }

  const markers: MapMarker[] = []
  if (pickup) markers.push({ id: "a", kind: "pickup", pos: [pickup.lat, pickup.lng], label: pickup.name })
  if (dropoff) markers.push({ id: "b", kind: "drop", pos: [dropoff.lat, dropoff.lng], label: dropoff.name })
  if (selectedStaff && pickup && (selectedStaff.base.lat !== pickup.lat || selectedStaff.base.lng !== pickup.lng)) markers.push({ id: "base", kind: "base", pos: [selectedStaff.base.lat, selectedStaff.base.lng], label: `${selectedStaff.name} (base)` })
  const fitPts: [number, number][] = route ? route.coords : markers.map((m) => m.pos)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[96svh] overflow-y-auto p-0 sm:max-w-6xl">
        {created ? (
          <div className="mx-auto max-w-lg p-6 sm:p-8">
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-9" />
            </motion.div>
            <DialogHeader className="text-center sm:text-center">
              <DialogTitle className="font-display text-2xl">{created.id} scheduled</DialogTitle>
              <DialogDescription>{created.staffName} has been notified on WhatsApp. When they tap “Start ride” in the staff app you'll get a WhatsApp alert and can track them live.</DialogDescription>
            </DialogHeader>
            <WhatsAppBubble to={created.staffName} body={created.body} className="mt-6" />
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" className="h-10 flex-1" onClick={() => onOpenChange(false)}>
                Done
              </Button>
              <Button
                className="h-10 flex-1"
                onClick={() => {
                  onOpenChange(false)
                  navigate("/admin/tracking")
                }}
              >
                <Radio className="size-4" /> Go to live tracking
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(submit)} className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <div className="min-w-0 p-5 sm:p-6">
              <DialogHeader className="mb-5 text-left">
                <DialogTitle className="font-display text-xl">New delivery</DialogTitle>
                <DialogDescription>Assign a staff member, set pickup and drop-off, and we'll plan the shortest road route. The staff member is notified on WhatsApp when you save.</DialogDescription>
              </DialogHeader>

              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel>Link to quote request (optional)</FieldLabel>
                  <Controller
                    control={control}
                    name="quoteId"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(v) => {
                          field.onChange(v)
                          if (v !== "none") applyQuote(v)
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="No quote" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No quote — manual delivery</SelectItem>
                          {quotes
                            .filter((q) => q.status !== "lost")
                            .map((q) => {
                              const c = clients.find((x) => x.id === q.clientId)
                              return (
                                <SelectItem key={q.id} value={q.id}>
                                  {q.id} · {c?.company || c?.name} · {q.items.length} item{q.items.length === 1 ? "" : "s"}
                                </SelectItem>
                              )
                            })}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field data-invalid={!!errs.staffId}>
                  <FieldLabel>Staff member</FieldLabel>
                  <Controller
                    control={control}
                    name="staffId"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-auto min-h-10 w-full py-1.5" aria-invalid={!!errs.staffId}>
                          <SelectValue placeholder="Choose staff" />
                        </SelectTrigger>
                        <SelectContent>
                          {staff.map((s) => (
                            <SelectItem key={s.id} value={s.id} disabled={s.status === "off_duty"}>
                              <span className="flex items-center gap-2.5">
                                <Avatar className="size-7">
                                  <AvatarImage src={s.avatar} className="object-cover" />
                                  <AvatarFallback className="text-[10px]">{initials(s.name)}</AvatarFallback>
                                </Avatar>
                                <span className="flex flex-col text-left leading-tight">
                                  <span className="font-medium">{s.name}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {s.role} · {s.vehicleNo}
                                  </span>
                                </span>
                                <StaffStatusBadge status={s.status} className="ml-1 scale-90" />
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {selectedStaff?.status === "on_delivery" ? <p className="text-xs text-amber-600">{selectedStaff.name} is on a delivery now — this one will be queued after it.</p> : null}
                  <FieldError errors={[errs.staffId]} />
                </Field>

                <div className="relative grid gap-3">
                  <Field data-invalid={!!errs.pickup}>
                    <FieldLabel>Pickup</FieldLabel>
                    <Controller control={control} name="pickup" render={({ field }) => <PlaceAutocomplete value={field.value} onChange={field.onChange} tone="pickup" placeholder="Search pickup location" invalid={!!errs.pickup} />} />
                    <FieldError errors={[errs.pickup as { message?: string } | undefined]} />
                  </Field>
                  <Field data-invalid={!!errs.dropoff}>
                    <FieldLabel>Delivery point</FieldLabel>
                    <Controller control={control} name="dropoff" render={({ field }) => <PlaceAutocomplete value={field.value} onChange={field.onChange} tone="drop" placeholder="Search delivery location" invalid={!!errs.dropoff} />} />
                    <FieldError errors={[errs.dropoff as { message?: string } | undefined]} />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field data-invalid={!!errs.date}>
                    <FieldLabel>Date</FieldLabel>
                    <Controller
                      control={control}
                      name="date"
                      render={({ field }) => (
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button type="button" variant="outline" className={cn("h-10 w-full justify-start font-normal", !field.value && "text-muted-foreground")}>
                              <CalendarIcon className="size-4" />
                              {field.value ? format(field.value, "EEE, d MMM") : "Pick a date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value} onSelect={(d) => d && field.onChange(d)} disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }} autoFocus />
                          </PopoverContent>
                        </Popover>
                      )}
                    />
                    <FieldError errors={[errs.date]} />
                  </Field>
                  <Field data-invalid={!!errs.time}>
                    <FieldLabel>Time</FieldLabel>
                    <Controller
                      control={control}
                      name="time"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="h-10 w-full">
                            <Clock className="size-4 text-muted-foreground" />
                            <SelectValue placeholder="Time" />
                          </SelectTrigger>
                          <SelectContent className="max-h-64">
                            {TIMES.map((t) => (
                              <SelectItem key={t} value={t}>
                                {format(new Date(`2000-01-01T${t}`), "h:mm a")}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError errors={[errs.time]} />
                  </Field>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field data-invalid={!!errs.contactName}>
                    <FieldLabel htmlFor="d-cn">Receiver name</FieldLabel>
                    <Input id="d-cn" {...register("contactName")} aria-invalid={!!errs.contactName} placeholder="Client contact at site" />
                    <FieldError errors={[errs.contactName]} />
                  </Field>
                  <Field data-invalid={!!errs.contactPhone}>
                    <FieldLabel htmlFor="d-cp">Client number</FieldLabel>
                    <Input id="d-cp" inputMode="tel" {...register("contactPhone")} aria-invalid={!!errs.contactPhone} placeholder="+92 300 1234567" />
                    <FieldError errors={[errs.contactPhone]} />
                  </Field>
                </div>

                <Field data-invalid={!!errs.items}>
                  <FieldLabel htmlFor="d-items">Goods to deliver</FieldLabel>
                  <Textarea id="d-items" rows={2} {...register("items")} aria-invalid={!!errs.items} placeholder="e.g. 6 drums ADSS 24F, 200 tension clamps" />
                  <FieldError errors={[errs.items]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="d-notes">Notes for staff (optional)</FieldLabel>
                  <Input id="d-notes" {...register("notes")} placeholder="Gate pass, forklift on site, call before arriving…" />
                </Field>
              </FieldGroup>

              <div className="mt-6 hidden gap-2 border-t pt-4 lg:flex lg:justify-end">
                <Button type="button" variant="outline" className="h-10" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="h-10 px-4" disabled={routeLoading}>
                  <MessageCircle className="size-4" /> Save & notify on WhatsApp
                </Button>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-3 border-t bg-muted/30 p-4 sm:p-5 lg:border-t-0 lg:border-l">
              <div className="relative">
                <MapView className="h-72 sm:h-80 lg:h-[460px]" markers={markers} routes={route ? [{ id: "route", coords: route.coords, color: "#1E6FD9" }] : []} fit={fitPts} fitKey={`${pickup?.lat},${pickup?.lng}|${dropoff?.lat},${dropoff?.lng}|${route?.source}`} />
                {!dropoff ? (
                  <div className="pointer-events-none absolute inset-x-4 top-4 z-10 rounded-lg bg-white/95 p-3 text-center text-sm shadow">
                    <MapPin className="mx-auto mb-1 size-5 text-signal" />
                    Choose a delivery point to plan the route
                  </div>
                ) : null}
                {routeLoading ? (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
                    <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium shadow">
                      <Loader2 className="size-4 animate-spin text-brand" /> Finding the shortest route…
                    </span>
                  </div>
                ) : null}
              </div>

              <AnimatePresence>
                {route && !routeLoading ? (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border bg-card p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        <Route className="size-3.5" /> Shortest route{route.source === "estimate" ? " (estimated)" : ""}
                      </span>
                      {pickup && dropoff ? (
                        <a href={googleMapsDirUrl(pickup, dropoff)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
                          Open in Google Maps <ExternalLink className="size-3" />
                        </a>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <div className="font-display text-2xl font-semibold text-navy">{route.distanceKm}</div>
                        <div className="text-xs text-muted-foreground">km</div>
                      </div>
                      <div>
                        <div className="font-display text-2xl font-semibold text-navy">{fmtDuration(route.durationMin)}</div>
                        <div className="text-xs text-muted-foreground">drive time</div>
                      </div>
                      <div>
                        <div className="font-display text-2xl font-semibold text-navy">{eta ? format(eta, "h:mm a") : "—"}</div>
                        <div className="text-xs text-muted-foreground">{eta && scheduled && eta.toDateString() !== scheduled.toDateString() ? `ETA ${format(eta, "d MMM")}` : "est. arrival"}</div>
                      </div>
                    </div>
                    {selectedStaff ? (
                      <div className="mt-3 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
                        <Truck className="size-3.5" /> {selectedStaff.name} · {selectedStaff.vehicle} · leaves {scheduled ? format(scheduled, "EEE d MMM, h:mm a") : "—"}
                      </div>
                    ) : null}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <div className="flex items-start gap-2 rounded-lg bg-brand/5 p-3 text-xs text-muted-foreground">
                <PackageCheck className="mt-0.5 size-4 shrink-0 text-brand" />
                Live tracking starts when the staff member taps “Start ride”. Their phone must keep the OptoTech staff app open with location on.
              </div>

              <div className="flex gap-2 lg:hidden">
                <Button type="button" variant="outline" className="h-11 flex-1" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="h-11 flex-[2]" disabled={routeLoading}>
                  <MessageCircle className="size-4" /> Save & notify
                </Button>
              </div>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
