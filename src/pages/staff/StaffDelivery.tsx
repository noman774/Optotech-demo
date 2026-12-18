import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeft, Camera, CheckCircle2, Clock, Crosshair, Flag, LocateFixed, MapPin, Navigation, Package, PackageCheck, Phone, Play, Route, ShieldAlert, Sparkles, StickyNote, X,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { MapView, type MapMarker, type MapRoute } from "@/components/common/map-view"
import { WhatsAppIcon } from "@/components/public/PublicLayout"
import { statusMeta, useStaffCtx } from "@/components/staff/staff-context"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { fmtDuration, googleMapsDirUrl, haversineKm, type LatLng } from "@/lib/geo"
import { fmtDateTime, fmtTime, telLink, timeAgo, waLink } from "@/lib/format"
import { useRide } from "@/lib/ride"
import { imageToDataUrl } from "@/lib/upload"
import type { Delivery, Place } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

export default function StaffDelivery() {
  const { id } = useParams()
  const d = useApp((s) => s.deliveries.find((x) => x.id === id))
  const { staff } = useStaffCtx()

  if (!d || d.staffId !== staff.id)
    return (
      <div className="px-6 py-16 text-center">
        <Package className="mx-auto size-10 text-muted-foreground" />
        <div className="mt-3 font-medium">Delivery not found</div>
        <Button asChild variant="outline" className="mt-4"><Link to="/staff">Back to home</Link></Button>
      </div>
    )
  return <DeliveryScreen d={d} />
}

function DeliveryScreen({ d }: { d: Delivery }) {
  const navigate = useNavigate()
  const { staff, myLocation, locationSource, activeRide } = useStaffCtx()
  const startRide = useApp((s) => s.startRide)
  const markPickedUp = useApp((s) => s.markPickedUp)
  const ride = useRide(d)
  const [follow, setFollow] = useState(true)
  const [confirmStart, setConfirmStart] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [done, setDone] = useState(false)

  const inProgress = d.status === "in_progress"
  const vehiclePos: LatLng | null = inProgress && ride ? ride.pos : null
  const me: LatLng = vehiclePos ?? myLocation
  const pickupLL: LatLng = [d.pickup.lat, d.pickup.lng]
  const dropLL: LatLng = [d.dropoff.lat, d.dropoff.lng]
  const toPickupKm = Math.round(haversineKm(myLocation, pickupLL) * 1.3 * 10) / 10
  const toPickupMin = (toPickupKm / 40) * 60

  const markers: MapMarker[] = useMemo(() => {
    const m: MapMarker[] = [
      { id: "a", pos: pickupLL, kind: "pickup", label: `Pickup · ${d.pickup.name}` },
      { id: "b", pos: dropLL, kind: "drop", label: `Drop · ${d.dropoff.name}` },
    ]
    if (vehiclePos) m.push({ id: "v", pos: vehiclePos, kind: "vehicle", label: "You (live)", photo: staff.avatar })
    else if (d.status === "scheduled") m.push({ id: "me", pos: myLocation, kind: "me", label: locationSource === "gps" ? "Your location" : "Your location (approx.)" })
    return m
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.status, d.pickup, d.dropoff, vehiclePos?.[0], vehiclePos?.[1], myLocation[0], myLocation[1]])

  const routes: MapRoute[] = useMemo(() => {
    const r: MapRoute[] = [{ id: "route", coords: d.route.coords, color: d.status === "completed" ? "#94a3b8" : "#1E6FD9" }]
    if (inProgress && ride) {
      const idx = Math.max(1, Math.round(ride.progress * (d.route.coords.length - 1)))
      r.push({ id: "done", coords: [...d.route.coords.slice(0, idx), ride.pos], color: "#E3262E", weight: 6 })
    }
    if (d.status === "scheduled") r.push({ id: "to-pickup", coords: [myLocation, pickupLL], color: "#0f1c3d", dashed: true, weight: 4 })
    return r
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.status, d.route.coords, ride?.progress, myLocation[0], myLocation[1]])

  const fit = d.status === "scheduled" ? [myLocation, pickupLL, dropLL] : [pickupLL, dropLL]

  const onStart = () => {
    if (activeRide && activeRide.id !== d.id) {
      toast.error(`Finish ${activeRide.id} first`, { description: "You can only run one ride at a time." })
      return
    }
    setConfirmStart(true)
  }

  if (done) return <SuccessScreen d={d} onBack={() => navigate("/staff")} />

  const s = statusMeta[d.status]

  return (
    <div className="relative">
      {/* Map */}
      <div className="relative h-[46svh] min-h-72 sm:h-[360px]">
        <MapView markers={markers} routes={routes} fit={fit} fitKey={`${d.id}-${d.status}-${d.route.source}`} follow={inProgress && follow ? vehiclePos ?? undefined : undefined} className="h-full rounded-none border-0" />
        <button onClick={() => navigate(-1)} className="absolute top-3 left-3 z-10 flex size-10 items-center justify-center rounded-full bg-background shadow-lg active:scale-95" aria-label="Back">
          <ArrowLeft className="size-5" />
        </button>
        {inProgress ? (
          <button onClick={() => setFollow((f) => !f)} className={cn("absolute top-3 right-3 z-10 inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-lg active:scale-95", follow ? "bg-brand text-white" : "bg-background")}>
            <Crosshair className="size-4" /> {follow ? "Following" : "Follow me"}
          </button>
        ) : null}
        {d.status === "scheduled" ? (
          <div className="absolute right-3 bottom-8 z-10 rounded-xl bg-background/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
            <div className="text-muted-foreground">You → pickup</div>
            <div className="font-display text-base font-semibold text-navy">{toPickupKm} km · {fmtDuration(toPickupMin)}</div>
          </div>
        ) : null}
      </div>

      {/* Sheet */}
      <div className="relative -mt-5 rounded-t-[1.6rem] bg-background px-4 pt-3 pb-4 shadow-[0_-8px_30px_-12px_rgb(0_0_0/0.25)]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/25" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-semibold text-navy">{d.id}</h1>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", s.cls)}>{s.label}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3.5" /> {fmtDateTime(d.scheduledAt)} · {timeAgo(d.scheduledAt)}</div>
          </div>
          {d.route.source === "osrm" ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-700"><Sparkles className="size-3" /> Optimised route</span> : null}
        </div>

        {/* live progress */}
        <AnimatePresence>
          {inProgress && ride ? (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 overflow-hidden">
              {ride.arrived ? (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <Flag className="size-8 shrink-0 rounded-full bg-emerald-600 p-1.5 text-white" />
                  <div className="text-sm">
                    <div className="font-semibold text-emerald-800">You've arrived at the drop location</div>
                    <div className="text-emerald-700/80">Hand over the goods and complete the delivery.</div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-navy p-4 text-white">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-xs text-white/60">Remaining</div>
                      <div className="font-display text-2xl font-semibold">{ride.remainingKm} km</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-white/60">ETA</div>
                      <div className="font-display text-2xl font-semibold">{fmtTime(new Date(Date.now() + ride.remainingMin * 60_000).toISOString())}</div>
                    </div>
                  </div>
                  <Progress value={ride.progress * 100} className="mt-3 h-2 bg-white/15 [&>div]:bg-signal" />
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-white/60"><LocateFixed className="size-3.5" /> Sharing live location with admin</div>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* stops */}
        <div className="mt-4 space-y-2.5">
          <Stop tone="pickup" label="Pickup" place={d.pickup} from={me} done={!!d.pickedUpAt || d.status === "completed"} />
          <Stop tone="drop" label="Drop-off" place={d.dropoff} from={me} done={d.status === "completed"} />
        </div>

        {/* contact */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border bg-card p-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-brand/10 text-brand"><Phone className="size-4.5" /></span>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-muted-foreground">Delivery contact</div>
            <div className="truncate text-sm font-semibold">{d.contactName}</div>
            <div className="text-xs text-muted-foreground">{d.contactPhone}</div>
          </div>
          <Button asChild size="icon-lg" variant="outline" className="size-11 rounded-full"><a href={telLink(d.contactPhone)} aria-label="Call"><Phone /></a></Button>
          <Button asChild size="icon-lg" className="size-11 rounded-full bg-whatsapp text-white hover:bg-whatsapp/90">
            <a href={waLink(d.contactPhone, `Assalam-o-Alaikum, this is ${staff.name} from OptoTech regarding delivery ${d.id}.`)} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsAppIcon className="size-5" /></a>
          </Button>
        </div>

        {/* details */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            { icon: Route, label: "Distance", value: `${d.route.distanceKm} km` },
            { icon: Clock, label: "Drive time", value: fmtDuration(d.route.durationMin) },
            { icon: MapPin, label: "Stops", value: "2" },
          ].map((x) => (
            <div key={x.label} className="rounded-xl bg-muted/70 p-2.5">
              <x.icon className="mx-auto size-4 text-brand" />
              <div className="mt-1 text-sm font-semibold text-navy">{x.value}</div>
              <div className="text-[10px] text-muted-foreground">{x.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2.5 rounded-2xl border bg-card p-3.5 text-sm">
          <div className="flex gap-2.5"><Package className="mt-0.5 size-4 shrink-0 text-brand" /><div><div className="text-xs text-muted-foreground">Items</div>{d.items}</div></div>
          {d.notes ? <div className="flex gap-2.5"><StickyNote className="mt-0.5 size-4 shrink-0 text-amber-600" /><div><div className="text-xs text-muted-foreground">Notes from admin</div>{d.notes}</div></div> : null}
        </div>

        {/* timeline */}
        <div className="mt-5">
          <h3 className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Timeline</h3>
          <ol className="relative space-y-4 border-l-2 border-muted pl-5">
            {[...d.events].reverse().map((e, i) => (
              <li key={i} className="relative">
                <span className={cn("absolute top-1 -left-[27px] size-3 rounded-full ring-4 ring-background", e.kind === "complete" ? "bg-emerald-500" : e.kind === "start" ? "bg-signal" : e.kind === "cancel" ? "bg-slate-400" : "bg-brand")} />
                <div className="text-sm">{e.text}</div>
                <div className="text-xs text-muted-foreground">{fmtDateTime(e.at)}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* action bar */}
      {d.status === "scheduled" || inProgress ? (
        <div className="sticky bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t bg-background/95 px-4 py-3 backdrop-blur-md">
          {d.status === "scheduled" ? (
            <div className="flex gap-2">
              <Button asChild variant="outline" className="h-12 rounded-xl px-4">
                <a href={googleMapsDirUrl(myLocation, d.pickup)} target="_blank" rel="noreferrer"><Navigation /> Pickup</a>
              </Button>
              <Button onClick={onStart} className="h-12 flex-1 rounded-xl bg-signal text-base hover:bg-signal/90"><Play className="fill-current" /> Start ride</Button>
            </div>
          ) : (
            <div className="flex gap-2">
              {!d.pickedUpAt ? (
                <Button variant="outline" className="h-12 flex-1 rounded-xl" onClick={() => { markPickedUp(d.id); toast.success("Marked as loaded") }}>
                  <PackageCheck /> Goods loaded
                </Button>
              ) : (
                <Button asChild variant="outline" className="h-12 flex-1 rounded-xl">
                  <a href={googleMapsDirUrl(ride?.pos ?? null, d.dropoff)} target="_blank" rel="noreferrer"><Navigation /> Navigate</a>
                </Button>
              )}
              <Button onClick={() => setCompleteOpen(true)} className={cn("h-12 flex-1 rounded-xl text-base", ride?.arrived ? "bg-emerald-600 hover:bg-emerald-600/90" : "")}>
                <CheckCircle2 /> Complete
              </Button>
            </div>
          )}
        </div>
      ) : null}

      <AlertDialog open={confirmStart} onOpenChange={setConfirmStart}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="mx-auto mb-1 flex size-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 sm:mx-0"><ShieldAlert className="size-6" /></div>
            <AlertDialogTitle>Start ride for {d.id}?</AlertDialogTitle>
            <AlertDialogDescription>
              Keep the app open and location on — admin tracks you live. If you close the app, tracking stops. Admin will be notified on WhatsApp that you've started.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction
              className="bg-signal hover:bg-signal/90"
              onClick={() => {
                startRide(d.id)
                setFollow(true)
                toast.success("Ride started", { description: "Admin notified on WhatsApp. Drive safe!" })
              }}
            >
              Start ride
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CompleteDialog d={d} open={completeOpen} onOpenChange={setCompleteOpen} onDone={() => setDone(true)} />
    </div>
  )
}

function Stop({ tone, label, place, from, done }: { tone: "pickup" | "drop"; label: string; place: Place; from: LatLng; done: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border p-3", done && "opacity-60")}>
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white", tone === "pickup" ? "bg-brand" : "bg-signal")}>
        {done ? <CheckCircle2 className="size-4.5" /> : tone === "pickup" ? "A" : "B"}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</div>
        <div className="truncate text-sm font-semibold">{place.name}</div>
        <div className="truncate text-xs text-muted-foreground">{place.address}</div>
      </div>
      <Button asChild size="sm" variant="secondary" className="h-10 shrink-0 rounded-xl px-3">
        <a href={googleMapsDirUrl(from, place)} target="_blank" rel="noreferrer"><Navigation /> Navigate</a>
      </Button>
    </div>
  )
}

const completeSchema = z.object({
  receivedBy: z.string().trim().min(2, "Enter who received the goods"),
  note: z.string().max(300).optional(),
})

function CompleteDialog({ d, open, onOpenChange, onDone }: { d: Delivery; open: boolean; onOpenChange: (v: boolean) => void; onDone: () => void }) {
  const completeDelivery = useApp((s) => s.completeDelivery)
  const addDeliveryEvent = useApp((s) => s.addDeliveryEvent)
  const [photo, setPhoto] = useState<string | null>(null)
  const form = useForm<z.infer<typeof completeSchema>>({ resolver: zodResolver(completeSchema), defaultValues: { receivedBy: d.contactName, note: "" } })

  const submit = form.handleSubmit((v) => {
    if (photo) addDeliveryEvent(d.id, { text: "Proof-of-delivery photo uploaded", kind: "info" })
    if (v.note) addDeliveryEvent(d.id, { text: `Note: ${v.note}`, kind: "info" })
    completeDelivery(d.id, v.receivedBy)
    toast.success(`${d.id} delivered`, { description: "Admin notified on WhatsApp." })
    onOpenChange(false)
    onDone()
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete delivery</DialogTitle>
          <DialogDescription>Confirm hand-over at {d.dropoff.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field data-invalid={!!form.formState.errors.receivedBy}>
            <FieldLabel htmlFor="receivedBy">Received by</FieldLabel>
            <Input id="receivedBy" className="h-11" aria-invalid={!!form.formState.errors.receivedBy} {...form.register("receivedBy")} />
            <FieldError errors={[form.formState.errors.receivedBy]} />
          </Field>
          <Field>
            <FieldLabel>Proof photo (optional)</FieldLabel>
            {photo ? (
              <div className="relative overflow-hidden rounded-xl border">
                <img src={photo} alt="Proof of delivery" className="h-40 w-full object-cover" />
                <button type="button" onClick={() => setPhoto(null)} className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white" aria-label="Remove photo"><X className="size-4" /></button>
              </div>
            ) : (
              <label className="flex h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed text-sm text-muted-foreground transition hover:border-brand/40 hover:bg-accent">
                <Camera className="size-6" /> Take or upload photo
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await imageToDataUrl(f, 900)) }} />
              </label>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="note">Note (optional)</FieldLabel>
            <Textarea id="note" rows={2} placeholder="e.g. 2 drums unloaded at gate 3" {...form.register("note")} />
          </Field>
          <Button type="submit" className="h-12 w-full rounded-xl bg-emerald-600 text-base hover:bg-emerald-600/90"><CheckCircle2 /> Confirm delivered</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  x: Math.sin(i * 12.9898) * 190,
  y: Math.cos(i * 78.233) * 190 + 40,
  r: (i * 47) % 540,
  d: 1.6 + (i % 5) * 0.2,
}))

function SuccessScreen({ d, onBack }: { d: Delivery; onBack: () => void }) {
  const colors = ["#E3262E", "#1E6FD9", "#F5D90A", "#2DA44E", "#22D3EE"]
  return (
    <div className="relative flex min-h-[70svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      {CONFETTI.map((c, i) => (
        <motion.span
          key={i}
          className="absolute top-1/3 left-1/2 size-2 rounded-sm"
          style={{ background: colors[i % colors.length] }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: c.x, y: c.y, opacity: 0, rotate: c.r }}
          transition={{ duration: c.d, ease: "easeOut" }}
        />
      ))}
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }} className="flex size-24 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/30">
        <CheckCircle2 className="size-12" />
      </motion.div>
      <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-6 font-display text-2xl font-semibold text-navy">Delivery completed!</motion.h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-2 text-sm text-muted-foreground">
        {d.id} delivered to {d.dropoff.name}. Admin has been notified on WhatsApp.
      </motion.p>
      <Button onClick={onBack} className="mt-8 h-12 rounded-xl px-8 text-base">Back to my deliveries</Button>
    </div>
  )
}
