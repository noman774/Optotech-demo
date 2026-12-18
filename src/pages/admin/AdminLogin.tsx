import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, Loader2, LockKeyhole, ShieldCheck, Smartphone } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { Logo } from "@/components/brand/logo"
import { normalizePkPhone, PK_PHONE } from "@/components/admin/core-ui"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { VIDEO } from "@/data/media"
import { useApp } from "@/store/app-store"

const phoneSchema = z.object({ phone: z.string().trim().regex(PK_PHONE, "Enter a valid Pakistani mobile number, e.g. +92 331 8588509") })
const otpSchema = z.object({ otp: z.string().length(6, "Enter the 6-digit code").refine((v) => ["123456"].includes(v), "Incorrect code. Demo code is 123456") })

export default function AdminLogin() {
  const session = useApp((s) => s.adminSession)
  const loginAdmin = useApp((s) => s.loginAdmin)
  const businessWa = useApp((s) => s.settings.whatsapp)
  const navigate = useNavigate()
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phone, setPhone] = useState("")
  const [sending, setSending] = useState(false)

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({ resolver: zodResolver(phoneSchema), defaultValues: { phone: businessWa } })
  const otpForm = useForm<z.infer<typeof otpSchema>>({ resolver: zodResolver(otpSchema), defaultValues: { otp: "" } })

  if (session) return <Navigate to="/admin" replace />

  const sendOtp = phoneForm.handleSubmit(async ({ phone }) => {
    setSending(true)
    await new Promise((r) => setTimeout(r, 700))
    const p = normalizePkPhone(phone)
    setPhone(p)
    setSending(false)
    setStep("otp")
    toast.success(`OTP sent via WhatsApp & SMS to ${p}`, { description: "Demo code: 123456" })
  })

  const verify = otpForm.handleSubmit(async () => {
    setSending(true)
    await new Promise((r) => setTimeout(r, 500))
    loginAdmin(phone)
    toast.success("Welcome back to OptoTech Admin")
    navigate("/admin")
  })

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-navy text-white lg:block">
        <video src={VIDEO.fiber} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/80 to-brand-deep/60" />
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo variant="white" className="h-10" />
          <div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="font-display text-5xl leading-tight font-semibold">
              Run the whole business <span className="text-gradient-brand">from one dashboard.</span>
            </motion.h1>
            <p className="mt-5 max-w-md text-white/70">Website content, products, quote requests, clients, social posts, staff and live deliveries — all in one secure place.</p>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
              {[
                ["OTP", "Phone login"],
                ["Live", "Delivery tracking"],
                ["WhatsApp", "Instant alerts"],
              ].map(([a, b]) => (
                <div key={a} className="glass rounded-xl p-4">
                  <div className="font-display text-lg font-semibold">{a}</div>
                  <div className="text-xs text-white/60">{b}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-xs text-white/50">© {new Date().getFullYear()} OptoTech Cables (Pvt.) Ltd.</div>
        </div>
      </div>

      {/* Form */}
      <div className="relative flex flex-col bg-background">
        <div className="flex items-center justify-between p-5 sm:p-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Website
          </Link>
          <Link to="/demo" className="text-sm font-medium text-brand hover:underline">
            Demo hub
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-16 sm:px-8">
          <div className="w-full max-w-sm">
            <Logo className="mb-10 h-9 lg:hidden" />
            <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              {step === "phone" ? <Smartphone className="size-6" /> : <LockKeyhole className="size-6" />}
            </div>
            <AnimatePresence mode="wait">
              {step === "phone" ? (
                <motion.form key="phone" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={sendOtp}>
                  <h2 className="font-display text-3xl font-semibold text-navy">Admin sign in</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Enter the registered admin mobile number. We'll send a one-time code by WhatsApp and SMS.</p>
                  <FieldGroup className="mt-8">
                    <Field data-invalid={!!phoneForm.formState.errors.phone}>
                      <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
                      <Input id="phone" inputMode="tel" autoComplete="tel" placeholder="+92 3xx xxxxxxx" className="h-11 text-base" aria-invalid={!!phoneForm.formState.errors.phone} {...phoneForm.register("phone")} />
                      <FieldError errors={[phoneForm.formState.errors.phone]} />
                    </Field>
                    <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={sending}>
                      {sending ? <Loader2 className="animate-spin" /> : null} Send OTP <ArrowRight />
                    </Button>
                  </FieldGroup>
                </motion.form>
              ) : (
                <motion.form key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={verify}>
                  <h2 className="font-display text-3xl font-semibold text-navy">Enter the code</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Sent to <span className="font-medium text-foreground">{phone}</span>.{" "}
                    <button type="button" className="font-medium text-brand hover:underline" onClick={() => setStep("phone")}>
                      Change
                    </button>
                  </p>
                  <FieldGroup className="mt-8">
                    <Field data-invalid={!!otpForm.formState.errors.otp}>
                      <FieldLabel>One-time password</FieldLabel>
                      <Controller
                        control={otpForm.control}
                        name="otp"
                        render={({ field }) => (
                          <InputOTP maxLength={6} value={field.value} onChange={field.onChange} autoFocus onComplete={() => verify()}>
                            <InputOTPGroup className="w-full justify-between gap-2">
                              {[0, 1, 2, 3, 4, 5].map((i) => (
                                <InputOTPSlot key={i} index={i} className="h-12 w-11 rounded-lg border text-lg first:rounded-l-lg last:rounded-r-lg" aria-invalid={!!otpForm.formState.errors.otp} />
                              ))}
                            </InputOTPGroup>
                          </InputOTP>
                        )}
                      />
                      <FieldError errors={[otpForm.formState.errors.otp]} />
                      <FieldDescription>
                        Demo OTP: <span className="font-mono font-semibold text-foreground">123456</span>
                      </FieldDescription>
                    </Field>
                    <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={sending}>
                      {sending ? <Loader2 className="animate-spin" /> : <ShieldCheck />} Verify & sign in
                    </Button>
                    <button type="button" className="text-sm text-muted-foreground hover:text-foreground" onClick={() => toast.info(`Code re-sent to ${phone}`, { description: "Demo code: 123456" })}>
                      Didn't get it? Resend code
                    </button>
                  </FieldGroup>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
