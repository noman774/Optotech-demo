import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, MapPin, ShieldCheck, Smartphone, Truck } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { LogoMark } from "@/components/brand/logo"
import { normalizePhone } from "@/components/staff/staff-context"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { initials } from "@/lib/format"
import { useApp } from "@/store/app-store"

const phoneSchema = z.object({
  phone: z.string().trim().min(10, "Enter your mobile number").refine((v) => /^3\d{9}$/.test(normalizePhone(v)), "Use format 03xx xxxxxxx"),
})
const otpSchema = z.object({ otp: z.string().length(6, "Enter the 6-digit code") })

export default function StaffLogin() {
  const staff = useApp((s) => s.staff)
  const session = useApp((s) => s.staffSession)
  const loginStaff = useApp((s) => s.loginStaff)
  const navigate = useNavigate()
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [staffId, setStaffId] = useState<string | null>(null)

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({ resolver: zodResolver(phoneSchema), defaultValues: { phone: "" } })
  const otpForm = useForm<z.infer<typeof otpSchema>>({ resolver: zodResolver(otpSchema), defaultValues: { otp: "" } })

  if (session) return <Navigate to="/staff" replace />

  const onPhone = phoneForm.handleSubmit(({ phone }) => {
    const match = staff.find((s) => normalizePhone(s.phone) === normalizePhone(phone))
    if (!match) {
      phoneForm.setError("phone", { message: "This number isn't registered as OptoTech staff. Ask admin to add you." })
      return
    }
    setStaffId(match.id)
    setStep("otp")
    toast.success("OTP sent", { description: `Code sent by SMS/WhatsApp to ${match.phone}. Demo code: 123456` })
  })

  const onOtp = otpForm.handleSubmit(({ otp }) => {
    if (otp !== "123456") {
      otpForm.setError("otp", { message: "Incorrect code. Demo code is 123456." })
      return
    }
    loginStaff(staffId!)
    const s = staff.find((x) => x.id === staffId)
    toast.success(`Welcome, ${s?.name.split(" ")[0]}`)
    navigate("/staff", { replace: true })
  })

  const selected = staff.find((s) => s.id === staffId)

  return (
    <div className="bg-navy-radial flex min-h-[100svh] items-center justify-center sm:p-6">
      <div className="relative flex min-h-[100svh] w-full max-w-[440px] flex-col overflow-hidden bg-background sm:min-h-[860px] sm:rounded-[2rem] sm:shadow-2xl sm:ring-8 sm:ring-black/40">
        <div className="bg-navy-radial relative overflow-hidden px-6 pt-12 pb-16 text-white">
          <div className="bg-grid absolute inset-0 opacity-40" />
          <motion.div initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8 }} className="absolute -right-6 bottom-6 text-white/10">
            <Truck className="size-40" strokeWidth={1} />
          </motion.div>
          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-white p-1.5"><LogoMark className="h-7" /></span>
              <span className="font-display text-lg font-semibold tracking-tight">OptoTech</span>
            </div>
            <h1 className="mt-8 font-display text-3xl font-semibold">Delivery Staff</h1>
            <p className="mt-2 text-sm text-white/70">Sign in with your registered mobile number to see your pickups and start rides.</p>
          </div>
        </div>

        <div className="relative -mt-8 flex-1 rounded-t-[1.75rem] bg-background px-6 pt-8 pb-8">
          <AnimatePresence mode="wait">
            {step === "phone" ? (
              <motion.form key="phone" onSubmit={onPhone} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <Field data-invalid={!!phoneForm.formState.errors.phone}>
                  <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
                  <div className="relative">
                    <Smartphone className="absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" />
                    <Input id="phone" inputMode="tel" autoComplete="tel" placeholder="0300 1112233" className="h-12 pl-11 text-base" aria-invalid={!!phoneForm.formState.errors.phone} {...phoneForm.register("phone")} />
                  </div>
                  <FieldError errors={[phoneForm.formState.errors.phone]} />
                </Field>
                <Button type="submit" className="h-12 w-full rounded-xl text-base">
                  Send OTP <ArrowRight />
                </Button>

                <div className="pt-2">
                  <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Demo staff accounts</div>
                  <div className="grid gap-2">
                    {staff.map((s) => (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => phoneForm.setValue("phone", s.phone.replace("+92 ", "0").replace(/\s/g, " "), { shouldValidate: true })}
                        className="flex items-center gap-3 rounded-xl border bg-card p-2.5 text-left transition hover:border-brand/40 hover:bg-accent active:scale-[0.99]"
                      >
                        {s.avatar ? <img src={s.avatar} alt="" className="size-9 rounded-full object-cover" /> : <span className="flex size-9 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{initials(s.name)}</span>}
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{s.name}</div>
                          <div className="text-xs text-muted-foreground">{s.phone} · {s.role}</div>
                        </div>
                        <span className={`size-2 rounded-full ${s.status === "off_duty" ? "bg-slate-300" : s.status === "on_delivery" ? "bg-emerald-500" : "bg-brand"}`} />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.form>
            ) : (
              <motion.form key="otp" onSubmit={onOtp} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <button type="button" onClick={() => setStep("phone")} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="size-4" /> Change number
                </button>
                <div>
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand"><ShieldCheck className="size-6" /></div>
                  <h2 className="mt-4 font-display text-2xl font-semibold text-navy">Enter verification code</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Sent to {selected?.phone}</p>
                </div>
                <Field data-invalid={!!otpForm.formState.errors.otp}>
                  <Controller
                    control={otpForm.control}
                    name="otp"
                    render={({ field }) => (
                      <InputOTP maxLength={6} value={field.value} onChange={(v) => { field.onChange(v); if (v.length === 6) setTimeout(() => onOtp(), 50) }} autoFocus containerClassName="justify-center">
                        <InputOTPGroup>
                          {[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} className="size-12 text-lg" />)}
                        </InputOTPGroup>
                      </InputOTP>
                    )}
                  />
                  <FieldError errors={[otpForm.formState.errors.otp]} className="text-center" />
                </Field>
                <div className="rounded-xl border border-dashed border-brand/30 bg-brand/5 p-3 text-center text-sm text-brand">Demo OTP: <b className="tracking-widest">123456</b></div>
                <Button type="submit" className="h-12 w-full rounded-xl text-base">Verify & sign in</Button>
                <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-800">
                  <MapPin className="mt-0.5 size-4 shrink-0" /> After sign-in, allow location access. Admin can only track you while the app is open.
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
        <div className="pb-safe px-6 pb-4 text-center text-xs text-muted-foreground">
          <Link to="/demo" className="hover:underline">← Back to demo hub</Link>
        </div>
      </div>
    </div>
  )
}
