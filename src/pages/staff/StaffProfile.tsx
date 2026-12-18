import { BadgeCheck, Car, IdCard, LogOut, MapPin, Phone, ShieldCheck, Smartphone, Star, UserRound } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useStaffCtx } from "@/components/staff/staff-context"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { fmtDate, initials } from "@/lib/format"
import { useApp } from "@/store/app-store"

const maskCnic = (c: string) => c.replace(/^(\d{5})-(\d{7})-(\d)$/, (_m, a: string, _b: string, d: string) => `${a}-•••••••-${d}`)

export default function StaffProfile() {
  const { staff, locationSource } = useStaffCtx()
  const deliveries = useApp((s) => s.deliveries).filter((d) => d.staffId === staff.id)
  const upsertStaff = useApp((s) => s.upsertStaff)
  const logoutStaff = useApp((s) => s.logoutStaff)
  const navigate = useNavigate()
  const completed = deliveries.filter((d) => d.status === "completed")
  const km = Math.round(completed.reduce((s, d) => s + d.route.distanceKm, 0))
  const onDelivery = staff.status === "on_delivery"

  const rows = [
    { icon: Phone, label: "Mobile", value: staff.phone },
    { icon: IdCard, label: "CNIC", value: maskCnic(staff.cnic) },
    { icon: Car, label: "Vehicle", value: `${staff.vehicle} · ${staff.vehicleNo}` },
    { icon: MapPin, label: "Base", value: staff.base.name },
    { icon: UserRound, label: "Emergency contact", value: staff.emergencyContact },
    { icon: BadgeCheck, label: "Joined", value: fmtDate(staff.joinedAt) },
  ]

  return (
    <div className="space-y-5 px-4 pt-5">
      <div className="bg-navy-radial relative overflow-hidden rounded-3xl p-5 text-white">
        <div className="bg-grid absolute inset-0 opacity-30" />
        <div className="relative flex items-center gap-4">
          {staff.avatar ? <img src={staff.avatar} alt="" className="size-18 rounded-2xl object-cover ring-4 ring-white/15" /> : <span className="flex size-18 items-center justify-center rounded-2xl bg-brand text-xl font-semibold">{initials(staff.name)}</span>}
          <div>
            <div className="font-display text-xl font-semibold">{staff.name}</div>
            <div className="text-sm text-white/70">{staff.role} · {staff.city}</div>
            <div className="mt-1 inline-flex items-center gap-1 text-sm text-amber-300"><Star className="size-4 fill-current" /> {staff.rating.toFixed(1)}</div>
          </div>
        </div>
        <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
          {[
            { label: "Deliveries", value: completed.length },
            { label: "km", value: km.toLocaleString() },
            { label: "Upcoming", value: deliveries.filter((d) => d.status === "scheduled").length },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/10 py-2.5">
              <div className="font-display text-lg font-semibold">{s.value}</div>
              <div className="text-[11px] text-white/60">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">Available for deliveries</div>
          <div className="text-xs text-muted-foreground">{onDelivery ? "You're on a delivery right now" : staff.status === "available" ? "Admin can assign you new deliveries" : "You're off duty"}</div>
        </div>
        <Switch
          checked={staff.status !== "off_duty"}
          disabled={onDelivery}
          onCheckedChange={(v) => {
            upsertStaff({ ...staff, status: v ? "available" : "off_duty" })
            toast.success(v ? "You're online" : "You're off duty")
          }}
        />
      </div>

      <div className="divide-y overflow-hidden rounded-2xl border bg-card">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3 p-3.5">
            <r.icon className="size-4.5 shrink-0 text-muted-foreground" />
            <div className="shrink-0 text-sm text-muted-foreground">{r.label}</div>
            <div className="ml-auto truncate text-right text-sm font-medium">{r.value}</div>
          </div>
        ))}
      </div>

      <div className="space-y-2 rounded-2xl border bg-card p-4 text-sm">
        <div className="flex items-center gap-2 font-semibold"><Smartphone className="size-4 text-brand" /> Location & tracking</div>
        <p className="text-muted-foreground">
          Location: <b className={locationSource === "gps" ? "text-emerald-600" : "text-amber-600"}>{locationSource === "gps" ? "GPS on" : "Approximate (permission off or outside Pakistan)"}</b>. Admin sees your live position only during an active ride, and only while this app stays open.
        </p>
        <div className="flex items-start gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" /> Your location is never tracked when you're off duty or between rides.</div>
      </div>

      <Button
        variant="destructive"
        className="h-12 w-full rounded-xl"
        onClick={() => {
          logoutStaff()
          navigate("/staff/login", { replace: true })
        }}
      >
        <LogOut /> Sign out
      </Button>
    </div>
  )
}
