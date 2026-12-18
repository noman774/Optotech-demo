import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "motion/react"
import { Camera, CheckCircle2, IdCard, MapPin, MessageCircle, MoreHorizontal, PencilLine, Phone, Plus, Search, Smartphone, Star, Trash2, Truck, UserPlus, Users } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { DeliveryStatusBadge, EmptyState, StaffStatusBadge } from "@/components/admin/ops-shared"
import { PageHeader, StatCard } from "@/components/admin/page-header"
import { PlaceAutocomplete } from "@/components/common/place-autocomplete"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { placeById } from "@/data/places"
import { fmtDate, fmtDateTime, initials, telLink, waLink } from "@/lib/format"
import type { Staff, StaffStatus } from "@/lib/types"
import { imageToDataUrl } from "@/lib/upload"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

/** Accepts +92 3xx xxxxxxx / 03xx-xxxxxxx with optional spaces/dashes. */
const isPkMobile = (v: string) => /^(\+92|0092|0)3\d{9}$/.test(v.replace(/[\s-]/g, ""))
const normPhone = (s: string) => {
  const d = s.replace(/[\s-]/g, "").replace(/^0092/, "+92").replace(/^0/, "+92")
  return d.length === 13 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : s.trim()
}

const placeSchema = z.object({ id: z.string().optional(), name: z.string(), address: z.string(), lat: z.number(), lng: z.number() })

const schema = z.object({
  name: z.string().trim().min(3, "Enter the full name"),
  phone: z.string().trim().refine(isPkMobile, "Use a Pakistani mobile number, e.g. +92 300 1234567"),
  cnic: z.string().trim().regex(/^\d{5}-\d{7}-\d$/, "CNIC format: 12345-1234567-1"),
  role: z.enum(["Driver", "Delivery Officer", "Rider"]),
  vehicle: z.string().trim().min(2, "Enter the vehicle"),
  vehicleNo: z.string().trim().min(3, "Enter the registration number"),
  city: z.string().trim().min(2, "Enter the city"),
  address: z.string().trim().min(4, "Enter the home address"),
  emergencyContact: z.string().trim().refine(isPkMobile, "Use a Pakistani mobile number"),
  status: z.enum(["available", "on_delivery", "off_duty"]),
  base: placeSchema.nullable().refine((v) => !!v, "Choose the staff member's base location"),
  avatar: z.string().optional(),
})
type FormInput = z.input<typeof schema>
type FormValues = z.output<typeof schema>

const empty = (): FormInput => ({ name: "", phone: "", cnic: "", role: "Driver", vehicle: "", vehicleNo: "", city: "", address: "", emergencyContact: "", status: "available", base: placeById("p-factory"), avatar: "" })

const formatCnic = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 13)
  if (d.length <= 5) return d
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`
}

export default function StaffAdmin() {
  const staff = useApp((s) => s.staff)
  const deliveries = useApp((s) => s.deliveries)
  const deleteStaff = useApp((s) => s.deleteStaff)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState<"all" | StaffStatus>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Staff | null>(null)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Staff | null>(null)

  const completedBy = useMemo(() => {
    const m: Record<string, number> = {}
    deliveries.forEach((d) => {
      if (d.status === "completed") m[d.staffId] = (m[d.staffId] ?? 0) + 1
    })
    return m
  }, [deliveries])

  const filtered = useMemo(() => staff.filter((s) => (status === "all" || s.status === status) && `${s.name} ${s.phone} ${s.vehicleNo} ${s.city} ${s.role}`.toLowerCase().includes(q.toLowerCase())), [staff, status, q])
  const viewing = staff.find((x) => x.id === viewingId) ?? null

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (s: Staff) => {
    setEditing(s)
    setFormOpen(true)
  }
  const tryDelete = (s: Staff) => {
    if (deliveries.some((d) => d.staffId === s.id && d.status === "in_progress")) {
      toast.error(`${s.name} is on a delivery right now`, { description: "Wait until the ride is completed (or cancel it) before removing this staff member." })
      return
    }
    setToDelete(s)
  }

  return (
    <div>
      <PageHeader
        title="Staff"
        description="Drivers, riders and delivery officers who carry OptoTech orders. Staff sign in to the staff app with their phone number and an OTP."
        actions={
          <Button className="h-9 px-3.5" onClick={openAdd}>
            <UserPlus className="size-4" /> Add staff
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total staff" value={staff.length} icon={Users} />
        <StatCard label="Available now" value={staff.filter((s) => s.status === "available").length} icon={CheckCircle2} tone="green" />
        <StatCard label="On delivery" value={staff.filter((s) => s.status === "on_delivery").length} icon={Truck} tone="signal" />
        <StatCard label="Deliveries completed" value={Object.values(completedBy).reduce((a, b) => a + b, 0)} icon={Star} tone="amber" />
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, phone, vehicle number or city" className="h-10 pl-9" />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
          <SelectTrigger className="h-10 w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="on_delivery">On delivery</SelectItem>
            <SelectItem value="off_duty">Off duty</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title={staff.length ? "No staff match your search" : "No staff yet"}>
          {staff.length ? "Try a different name, phone or status." : "Add your first driver or rider to start assigning deliveries."}
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((s) => (
              <motion.div key={s.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
                <div className="group flex h-full flex-col rounded-xl border bg-card p-4 shadow-xs transition hover:shadow-md">
                  <div className="flex items-start gap-3">
                    <button type="button" onClick={() => setViewingId(s.id)} className="relative shrink-0" aria-label={`View ${s.name}`}>
                      <Avatar className="size-14 ring-2 ring-background">
                        <AvatarImage src={s.avatar} alt={s.name} className="object-cover" />
                        <AvatarFallback className="bg-brand/10 font-semibold text-brand">{initials(s.name)}</AvatarFallback>
                      </Avatar>
                      <span className={cn("absolute right-0 bottom-0 size-3.5 rounded-full ring-2 ring-card", s.status === "available" ? "bg-emerald-500" : s.status === "on_delivery" ? "bg-signal" : "bg-slate-400")} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <button type="button" onClick={() => setViewingId(s.id)} className="block max-w-full truncate text-left font-display font-semibold text-navy hover:underline">
                        {s.name}
                      </button>
                      <div className="text-xs text-muted-foreground">
                        {s.role} · {s.city}
                      </div>
                      <div className="mt-1.5">
                        <StaffStatusBadge status={s.status} />
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label="Staff actions">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setViewingId(s.id)}>
                          <IdCard className="size-4" /> View record
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(s)}>
                          <PencilLine className="size-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => tryDelete(s)}>
                          <Trash2 className="size-4" /> Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                    <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                      <Phone className="size-3.5 shrink-0" />
                      <span className="truncate text-foreground">{s.phone}</span>
                    </div>
                    <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                      <Truck className="size-3.5 shrink-0" />
                      <span className="truncate text-foreground">{s.vehicleNo}</span>
                    </div>
                    <div className="col-span-2 flex min-w-0 items-center gap-2 text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span className="truncate">Base: {s.base.name}</span>
                    </div>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t pt-3 text-sm [margin-top:max(1rem,auto)]">
                    <span className="flex items-center gap-1 font-medium text-navy">
                      <Star className="size-4 fill-amber-400 text-amber-400" /> {s.rating.toFixed(1)}
                    </span>
                    <span className="text-muted-foreground">
                      <span className="font-semibold text-navy">{completedBy[s.id] ?? 0}</span> delivered
                    </span>
                    <div className="flex gap-1">
                      <Button asChild variant="ghost" size="icon-sm" aria-label="WhatsApp">
                        <a href={waLink(s.phone)} target="_blank" rel="noreferrer">
                          <MessageCircle className="size-4 text-whatsapp" />
                        </a>
                      </Button>
                      <Button asChild variant="ghost" size="icon-sm" aria-label="Call">
                        <a href={telLink(s.phone)}>
                          <Phone className="size-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <StaffFormSheet open={formOpen} onOpenChange={setFormOpen} staff={editing} />
      <StaffDetailSheet
        staff={viewing}
        onClose={() => setViewingId(null)}
        onEdit={(s) => {
          setViewingId(null)
          openEdit(s)
        }}
      />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>They will no longer be able to sign in to the staff app or receive deliveries. Their past delivery records are kept.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (toDelete) deleteStaff(toDelete.id)
                toast.success(`${toDelete?.name} removed`)
                setToDelete(null)
              }}
            >
              Remove staff
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <button type="button" onClick={openAdd} className="fixed right-5 bottom-5 z-30 flex size-14 items-center justify-center rounded-full bg-brand text-white shadow-lg sm:hidden" aria-label="Add staff">
        <Plus className="size-6" />
      </button>
    </div>
  )
}

function StaffFormSheet({ open, onOpenChange, staff }: { open: boolean; onOpenChange: (o: boolean) => void; staff: Staff | null }) {
  const upsertStaff = useApp((s) => s.upsertStaff)
  const fileRef = useRef<HTMLInputElement>(null)
  const { control, register, handleSubmit, reset, setValue, formState } = useForm<FormInput, unknown, FormValues>({ resolver: zodResolver(schema), defaultValues: empty() })
  const avatar = useWatch({ control, name: "avatar" })
  const name = useWatch({ control, name: "name" })
  const errs = formState.errors

  useEffect(() => {
    if (open) reset(staff ? { ...staff, role: staff.role as FormInput["role"], avatar: staff.avatar ?? "" } : empty())
  }, [open, staff, reset])

  const submit = (v: FormValues) => {
    const rec: Staff = {
      id: staff?.id ?? `st-${Math.random().toString(36).slice(2, 7)}`,
      name: v.name.trim(),
      phone: normPhone(v.phone),
      cnic: v.cnic,
      role: v.role,
      vehicle: v.vehicle,
      vehicleNo: v.vehicleNo.toUpperCase(),
      city: v.city,
      address: v.address,
      emergencyContact: normPhone(v.emergencyContact),
      status: v.status,
      base: v.base!,
      avatar: v.avatar || undefined,
      rating: staff?.rating ?? 5,
      joinedAt: staff?.joinedAt ?? new Date().toISOString(),
    }
    upsertStaff(rec)
    toast.success(staff ? "Staff record updated" : `${rec.name} added`, { description: staff ? undefined : "They can now sign in to the staff app with this phone number." })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        <SheetHeader className="border-b">
          <SheetTitle className="font-display text-lg">{staff ? "Edit staff member" : "Add staff member"}</SheetTitle>
          <SheetDescription>Details are used for dispatch, WhatsApp alerts and the staff app sign-in.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(submit)} className="flex flex-1 flex-col">
          <FieldGroup className="gap-4 p-4">
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => fileRef.current?.click()} className="group relative" aria-label="Upload photo">
                <Avatar className="size-20">
                  <AvatarImage src={avatar} className="object-cover" />
                  <AvatarFallback className="bg-brand/10 text-xl font-semibold text-brand">{name ? initials(name) : <Camera className="size-6" />}</AvatarFallback>
                </Avatar>
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition group-hover:opacity-100">
                  <Camera className="size-5" />
                </span>
              </button>
              <div className="text-sm">
                <div className="font-medium text-navy">Profile photo</div>
                <div className="text-xs text-muted-foreground">Shown on the live tracking map.</div>
                <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => fileRef.current?.click()}>
                  Upload photo
                </Button>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (f) setValue("avatar", await imageToDataUrl(f, 320, 0.85))
                }}
              />
            </div>

            <Field data-invalid={!!errs.name}>
              <FieldLabel htmlFor="s-name">Full name</FieldLabel>
              <Input id="s-name" {...register("name")} aria-invalid={!!errs.name} placeholder="e.g. Waqas Ahmed" />
              <FieldError errors={[errs.name]} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errs.phone}>
                <FieldLabel htmlFor="s-phone">Mobile (sign-in & WhatsApp)</FieldLabel>
                <Input id="s-phone" inputMode="tel" {...register("phone")} aria-invalid={!!errs.phone} placeholder="+92 300 1234567" />
                <FieldError errors={[errs.phone]} />
              </Field>
              <Field data-invalid={!!errs.cnic}>
                <FieldLabel htmlFor="s-cnic">CNIC</FieldLabel>
                <Controller control={control} name="cnic" render={({ field }) => <Input id="s-cnic" inputMode="numeric" value={field.value} onChange={(e) => field.onChange(formatCnic(e.target.value))} onBlur={field.onBlur} aria-invalid={!!errs.cnic} placeholder="12345-1234567-1" />} />
                <FieldError errors={[errs.cnic]} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Role</FieldLabel>
                <Controller
                  control={control}
                  name="role"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Driver">Driver</SelectItem>
                        <SelectItem value="Delivery Officer">Delivery Officer</SelectItem>
                        <SelectItem value="Rider">Rider</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field>
                <FieldLabel>Status</FieldLabel>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="on_delivery">On delivery</SelectItem>
                        <SelectItem value="off_duty">Off duty</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>

            <FieldSeparator>Vehicle</FieldSeparator>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errs.vehicle}>
                <FieldLabel htmlFor="s-veh">Vehicle</FieldLabel>
                <Input id="s-veh" {...register("vehicle")} aria-invalid={!!errs.vehicle} placeholder="Hino 300 truck" />
                <FieldError errors={[errs.vehicle]} />
              </Field>
              <Field data-invalid={!!errs.vehicleNo}>
                <FieldLabel htmlFor="s-vno">Registration no.</FieldLabel>
                <Input id="s-vno" className="uppercase" {...register("vehicleNo")} aria-invalid={!!errs.vehicleNo} placeholder="LES-4521" />
                <FieldError errors={[errs.vehicleNo]} />
              </Field>
            </div>
            <Field data-invalid={!!errs.base}>
              <FieldLabel>Base location (where rides usually start)</FieldLabel>
              <Controller control={control} name="base" render={({ field }) => <PlaceAutocomplete value={field.value} onChange={field.onChange} tone="pickup" invalid={!!errs.base} />} />
              <FieldError errors={[errs.base as { message?: string } | undefined]} />
            </Field>

            <FieldSeparator>Personal</FieldSeparator>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errs.city}>
                <FieldLabel htmlFor="s-city">City</FieldLabel>
                <Input id="s-city" {...register("city")} aria-invalid={!!errs.city} />
                <FieldError errors={[errs.city]} />
              </Field>
              <Field data-invalid={!!errs.emergencyContact}>
                <FieldLabel htmlFor="s-em">Emergency contact</FieldLabel>
                <Input id="s-em" inputMode="tel" {...register("emergencyContact")} aria-invalid={!!errs.emergencyContact} placeholder="+92 3xx xxxxxxx" />
                <FieldError errors={[errs.emergencyContact]} />
              </Field>
            </div>
            <Field data-invalid={!!errs.address}>
              <FieldLabel htmlFor="s-addr">Home address</FieldLabel>
              <Textarea id="s-addr" rows={2} {...register("address")} aria-invalid={!!errs.address} />
              <FieldError errors={[errs.address]} />
            </Field>
          </FieldGroup>
          <div className="sticky bottom-0 mt-auto flex gap-2 border-t bg-background p-4">
            <Button type="button" variant="outline" className="h-10 flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="h-10 flex-1">
              {staff ? "Save changes" : "Add staff member"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}

function StaffDetailSheet({ staff, onClose, onEdit }: { staff: Staff | null; onClose: () => void; onEdit: (s: Staff) => void }) {
  const deliveries = useApp((s) => s.deliveries)
  const navigate = useNavigate()
  const mine = useMemo(() => (staff ? deliveries.filter((d) => d.staffId === staff.id).sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt)) : []), [deliveries, staff])
  const done = mine.filter((d) => d.status === "completed")
  const km = done.reduce((a, d) => a + d.route.distanceKm, 0)
  return (
    <Sheet open={!!staff} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        {staff ? (
          <>
            <div className="bg-navy-radial relative px-5 pt-10 pb-6 text-white">
              <SheetHeader className="p-0">
                <div className="flex items-center gap-4">
                  <Avatar className="size-20 ring-4 ring-white/15">
                    <AvatarImage src={staff.avatar} className="object-cover" />
                    <AvatarFallback className="bg-white/10 text-xl text-white">{initials(staff.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-left">
                    <SheetTitle className="truncate font-display text-xl text-white">{staff.name}</SheetTitle>
                    <SheetDescription className="text-white/70">
                      {staff.role} · joined {fmtDate(staff.joinedAt)}
                    </SheetDescription>
                    <StaffStatusBadge status={staff.status} className="mt-2 bg-white/10 text-white" />
                  </div>
                </div>
              </SheetHeader>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  { l: "Delivered", v: done.length },
                  { l: "km driven", v: Math.round(km) },
                  { l: "Rating", v: staff.rating.toFixed(1) },
                ].map((x) => (
                  <div key={x.l} className="glass rounded-lg py-2">
                    <div className="font-display text-xl font-semibold">{x.v}</div>
                    <div className="text-[11px] text-white/70">{x.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-5 p-5">
              <div className="grid grid-cols-2 gap-2">
                <Button className="h-10" onClick={() => navigate(`/admin/deliveries?new=1&staff=${staff.id}`)} disabled={staff.status === "off_duty"}>
                  <Truck className="size-4" /> Assign delivery
                </Button>
                <Button variant="outline" className="h-10" onClick={() => onEdit(staff)}>
                  <PencilLine className="size-4" /> Edit record
                </Button>
                <Button asChild variant="outline" className="h-10">
                  <a href={waLink(staff.phone)} target="_blank" rel="noreferrer">
                    <MessageCircle className="size-4 text-whatsapp" /> WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline" className="h-10">
                  <a href={telLink(staff.phone)}>
                    <Phone className="size-4" /> Call
                  </a>
                </Button>
              </div>

              <div className="rounded-xl border">
                {[
                  ["Mobile", staff.phone],
                  ["CNIC", staff.cnic],
                  ["Vehicle", `${staff.vehicle} · ${staff.vehicleNo}`],
                  ["Base", `${staff.base.name}, ${staff.base.address}`],
                  ["City", staff.city],
                  ["Address", staff.address],
                  ["Emergency contact", staff.emergencyContact],
                ].map(([k, val]) => (
                  <div key={k} className="flex gap-4 border-b px-4 py-2.5 text-sm last:border-0">
                    <span className="w-28 shrink-0 text-muted-foreground sm:w-32">{k}</span>
                    <span className="min-w-0 font-medium break-words text-navy">{val}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 rounded-xl bg-brand/5 p-3 text-sm">
                <Smartphone className="mt-0.5 size-4 shrink-0 text-brand" />
                <p className="text-muted-foreground">
                  {staff.name.split(" ")[0]} signs in to the staff app at <span className="font-medium text-navy">/staff/login</span> with <span className="font-medium text-navy">{staff.phone}</span> and a one-time code. The app must stay open with location on during rides so you can track them live.
                </p>
              </div>

              <div>
                <div className="mb-2 font-display font-semibold text-navy">Delivery history</div>
                {mine.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No deliveries assigned yet.</p>
                ) : (
                  <div className="space-y-2">
                    {mine.map((d) => (
                      <button key={d.id} type="button" onClick={() => navigate(d.status === "in_progress" ? `/admin/tracking?d=${d.id}` : `/admin/deliveries?view=${d.id}`)} className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition hover:bg-muted/50">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-navy">{d.id}</span>
                            <DeliveryStatusBadge status={d.status} />
                          </div>
                          <div className="mt-1 truncate text-sm">
                            {d.pickup.name} → {d.dropoff.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {fmtDateTime(d.scheduledAt)} · {d.route.distanceKm} km
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
