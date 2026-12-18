import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, Building2, Check, CheckCheck, ClipboardList, Mail, MapPin, Phone, Plus, Search, ShieldCheck, Trash2, User } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useMemo, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import { z } from "zod"
import { CategoryIcon, WhatsAppIcon } from "@/components/public/PublicLayout"
import { QtyStepper } from "@/components/public/add-to-quote"
import { ProductVisual } from "@/components/public/product-card"
import { Container } from "@/components/public/section"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { UNIT_LABEL } from "@/data/products"
import { fmtTime, waLink } from "@/lib/format"
import type { Quote as QuoteT, Unit } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp, useContent } from "@/store/app-store"

const STEPS = ["Your products", "Your details", "Review & send"]

const phoneRe = /^(\+92|0092|0)?\s?3\d{2}[\s-]?\d{7}$/
const detailsSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  company: z.string().trim().max(80).optional(),
  phone: z.string().trim().regex(phoneRe, "Enter a Pakistani mobile number, e.g. 0300 1234567"),
  email: z.email("Enter a valid email address"),
  type: z.string().min(1, "Choose what describes you best"),
  city: z.string().trim().min(2, "Which city are you in?"),
  address: z.string().trim().min(5, "Add a delivery or office address"),
  deliveryCity: z.string().trim().optional(),
  requiredBy: z.string().optional(),
  message: z.string().max(500, "Keep it under 500 characters").optional(),
})
type Details = z.infer<typeof detailsSchema>

export default function Quote() {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState<QuoteT | null>(null)
  const [details, setDetails] = useState<Details | null>(null)
  const submitQuote = useApp((s) => s.submitQuote)

  const form = useForm<Details>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { name: "", company: "", phone: "", email: "", type: "", city: "", address: "", deliveryCity: "", requiredBy: "", message: "" },
  })

  const go = (n: number) => {
    setStep(n)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const submit = () => {
    if (!details) return
    const phone = details.phone.replace(/\s|-/g, "").replace(/^0092/, "+92").replace(/^0/, "+92")
    const q = submitQuote(
      { name: details.name, company: details.company ?? "", phone, email: details.email, city: details.city, address: details.address, type: details.type },
      { message: details.message || undefined, deliveryCity: details.deliveryCity || details.city, requiredBy: details.requiredBy || undefined },
    )
    setDone(q)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (done) return <Success quote={done} name={details?.name ?? ""} />

  return (
    <section className="min-h-svh bg-muted/40 pt-24 pb-20 lg:pt-28">
      <Container className="max-w-6xl">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-navy sm:text-4xl">Request a quotation</h1>
          <p className="mt-2 text-muted-foreground">No payment or checkout — our team replies with prices and availability.</p>
        </div>
        <Stepper step={step} onStep={(i) => i < step && go(i)} />

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }} className="mt-8">
            {step === 0 ? <StepCart onNext={() => go(1)} /> : null}
            {step === 1 ? (
              <StepDetails
                form={form}
                onBack={() => go(0)}
                onNext={form.handleSubmit((v) => {
                  setDetails(v)
                  go(2)
                })}
              />
            ) : null}
            {step === 2 && details ? <StepReview details={details} onBack={() => go(1)} onEditCart={() => go(0)} onSubmit={submit} /> : null}
          </motion.div>
        </AnimatePresence>
      </Container>
    </section>
  )
}

function Stepper({ step, onStep }: { step: number; onStep: (i: number) => void }) {
  return (
    <div className="mx-auto flex max-w-xl items-center">
      {STEPS.map((s, i) => (
        <div key={s} className="flex flex-1 items-center last:flex-none">
          <button onClick={() => onStep(i)} className="flex flex-col items-center gap-2">
            <motion.span animate={{ scale: step === i ? 1.08 : 1 }} className={cn("flex size-10 items-center justify-center rounded-full border-2 font-display text-sm font-semibold transition", i < step ? "border-brand bg-brand text-white" : i === step ? "border-brand bg-white text-brand shadow-lg shadow-brand/20" : "border-border bg-white text-muted-foreground")}>
              {i < step ? <Check className="size-4" /> : i + 1}
            </motion.span>
            <span className={cn("text-xs font-medium whitespace-nowrap sm:text-sm", i <= step ? "text-navy" : "text-muted-foreground")}>{s}</span>
          </button>
          {i < STEPS.length - 1 ? (
            <div className="relative mx-2 mb-6 h-0.5 flex-1 overflow-hidden rounded-full bg-border">
              <motion.div className="absolute inset-y-0 left-0 bg-brand" animate={{ width: i < step ? "100%" : "0%" }} transition={{ duration: 0.5 }} />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function StepCart({ onNext }: { onNext: () => void }) {
  const cart = useApp((s) => s.cart)
  const products = useApp((s) => s.products)
  const categories = useApp((s) => s.categories)
  const update = useApp((s) => s.updateCartItem)
  const remove = useApp((s) => s.removeFromCart)
  const add = useApp((s) => s.addToCart)
  const [cat, setCat] = useState(categories[0]?.id)
  const [q, setQ] = useState("")
  const browse = useMemo(() => {
    const s = q.toLowerCase()
    return products.filter((p) => p.status === "active" && (q ? `${p.name} ${p.code}`.toLowerCase().includes(s) : p.categoryId === cat))
  }, [products, cat, q])

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      {/* Selected */}
      <div className="rounded-3xl border bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-navy">Selected products</h2>
          <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">{cart.length} items</span>
        </div>
        {cart.length === 0 ? (
          <div className="rounded-2xl border border-dashed py-14 text-center">
            <ClipboardList className="mx-auto size-10 text-muted-foreground" />
            <div className="mt-3 font-semibold text-navy">Nothing selected yet</div>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">Pick products from the “Add more products” list — mix any categories into one request.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {cart.map((item) => {
                const p = products.find((x) => x.id === item.productId)
                if (!p) return null
                return (
                  <motion.li key={item.productId} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="rounded-2xl border p-3 sm:p-4">
                    <div className="flex gap-3">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border sm:w-24">
                        <ProductVisual product={p} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link to={`/products/${p.slug}`} className="line-clamp-1 font-semibold text-navy hover:text-brand">
                              {p.name}
                            </Link>
                            <div className="text-xs text-muted-foreground">{p.code}</div>
                          </div>
                          <button onClick={() => remove(p.id)} className="rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label="Remove">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <QtyStepper value={item.qty} onChange={(n) => update(p.id, { qty: Number.isNaN(n) ? 1 : Math.max(1, n) })} />
                          <Select value={item.unit} onValueChange={(u) => update(p.id, { unit: u as Unit })}>
                            <SelectTrigger className="h-10 w-28">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {p.units.map((u) => (
                                <SelectItem key={u} value={u}>
                                  {UNIT_LABEL[u]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {p.fiberCounts?.length ? (
                            <Select value={item.variant} onValueChange={(v) => update(p.id, { variant: v })}>
                              <SelectTrigger className="h-10 w-24">
                                <SelectValue placeholder="Fibres" />
                              </SelectTrigger>
                              <SelectContent>
                                {p.fiberCounts.map((f) => (
                                  <SelectItem key={f} value={f}>
                                    {f}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-brand" /> No payment required at any step
          </p>
          <Button size="lg" disabled={!cart.length} onClick={onNext} className="h-12 rounded-full bg-brand px-8 text-base hover:bg-brand-deep">
            Next: your details <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* Browse more */}
      <div className="rounded-3xl border bg-white p-5 shadow-xs sm:p-6 lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:overflow-hidden lg:flex lg:flex-col">
        <h2 className="font-display text-xl font-semibold text-navy">Add more products</h2>
        <div className="relative mt-4">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all products" className="h-10 rounded-full pl-9" />
        </div>
        {!q ? (
          <div className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {categories.map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)} className={cn("flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition", cat === c.id ? "border-navy bg-navy text-white" : "text-slate-600 hover:border-navy/30")}>
                <CategoryIcon name={c.icon} className="size-3.5" />
                {c.name}
              </button>
            ))}
          </div>
        ) : null}
        <ul className="mt-3 max-h-[420px] space-y-1 overflow-y-auto pr-1 lg:max-h-none lg:flex-1">
          {browse.map((p) => {
            const added = cart.some((c) => c.productId === p.id)
            return (
              <li key={p.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted/60">
                <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border">
                  <ProductVisual product={p} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-navy">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.code}</div>
                </div>
                <Button
                  size="sm"
                  variant={added ? "secondary" : "outline"}
                  disabled={added}
                  onClick={() => add({ productId: p.id, qty: 1, unit: p.units[0], variant: p.fiberCounts?.[0] })}
                  className="rounded-full"
                  aria-label={`Add ${p.name}`}
                >
                  {added ? <Check className="size-4" /> : <Plus className="size-4" />}
                  <span className="hidden sm:inline">{added ? "Added" : "Add"}</span>
                </Button>
              </li>
            )
          })}
          {!browse.length ? <li className="py-8 text-center text-sm text-muted-foreground">No products found</li> : null}
        </ul>
      </div>
    </div>
  )
}

function StepDetails({ form, onBack, onNext }: { form: ReturnType<typeof useForm<Details>>; onBack: () => void; onNext: () => void }) {
  const { register, control, formState } = form
  const e = formState.errors
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault()
        onNext()
      }}
      className="mx-auto max-w-3xl rounded-3xl border bg-white p-5 shadow-xs sm:p-8"
    >
      <h2 className="font-display text-xl font-semibold text-navy">Your details</h2>
      <p className="mt-1 text-sm text-muted-foreground">We'll use these to send your quotation — usually on WhatsApp the same working day.</p>
      <FieldGroup className="mt-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!e.name}>
            <FieldLabel htmlFor="name">Full name *</FieldLabel>
            <Input id="name" autoComplete="name" placeholder="e.g. Ahmed Khan" {...register("name")} aria-invalid={!!e.name} />
            <FieldError errors={[e.name]} />
          </Field>
          <Field data-invalid={!!e.company}>
            <FieldLabel htmlFor="company">Company</FieldLabel>
            <Input id="company" autoComplete="organization" placeholder="Company or ISP name" {...register("company")} />
          </Field>
          <Field data-invalid={!!e.phone}>
            <FieldLabel htmlFor="phone">Mobile / WhatsApp *</FieldLabel>
            <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" {...register("phone")} aria-invalid={!!e.phone} />
            <FieldError errors={[e.phone]} />
          </Field>
          <Field data-invalid={!!e.email}>
            <FieldLabel htmlFor="email">Email *</FieldLabel>
            <Input id="email" type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} aria-invalid={!!e.email} />
            <FieldError errors={[e.email]} />
          </Field>
          <Controller
            control={control}
            name="type"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>You are a… *</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger aria-invalid={fieldState.invalid} className="w-full">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {["ISP", "Telecom operator", "Contractor", "EPC", "Utility", "Distributor", "Real estate", "Enterprise", "Government", "Individual"].map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Field data-invalid={!!e.city}>
            <FieldLabel htmlFor="city">City *</FieldLabel>
            <Input id="city" autoComplete="address-level2" placeholder="Lahore" {...register("city")} aria-invalid={!!e.city} />
            <FieldError errors={[e.city]} />
          </Field>
        </div>
        <Field data-invalid={!!e.address}>
          <FieldLabel htmlFor="address">Address *</FieldLabel>
          <Input id="address" autoComplete="street-address" placeholder="Office or delivery address" {...register("address")} aria-invalid={!!e.address} />
          <FieldError errors={[e.address]} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="deliveryCity">Delivery city (if different)</FieldLabel>
            <Input id="deliveryCity" placeholder="Site location" {...register("deliveryCity")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="requiredBy">Required by</FieldLabel>
            <Input id="requiredBy" type="date" {...register("requiredBy")} />
          </Field>
        </div>
        <Field data-invalid={!!e.message}>
          <FieldLabel htmlFor="message">Project notes</FieldLabel>
          <Textarea id="message" rows={4} placeholder="Span lengths, sheath colour, printing, drum length, site access…" {...register("message")} />
          <FieldError errors={[e.message]} />
        </Field>
      </FieldGroup>
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button type="button" variant="ghost" size="lg" onClick={onBack} className="h-12 rounded-full">
          <ArrowLeft className="size-4" /> Back to products
        </Button>
        <Button type="submit" size="lg" className="h-12 rounded-full bg-brand px-8 text-base hover:bg-brand-deep">
          Review request <ArrowRight className="size-4" />
        </Button>
      </div>
    </form>
  )
}

function StepReview({ details, onBack, onEditCart, onSubmit }: { details: Details; onBack: () => void; onEditCart: () => void; onSubmit: () => void }) {
  const cart = useApp((s) => s.cart)
  const products = useApp((s) => s.products)
  const [sending, setSending] = useState(false)
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="rounded-3xl border bg-white p-5 shadow-xs sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-navy">Products ({cart.length})</h2>
          <button onClick={onEditCart} className="text-sm font-semibold text-brand">
            Edit
          </button>
        </div>
        <ul className="mt-4 divide-y">
          {cart.map((i) => {
            const p = products.find((x) => x.id === i.productId)!
            return (
              <li key={i.productId} className="flex items-center gap-3 py-3">
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border">
                  <ProductVisual product={p} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-navy">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.code}
                    {i.variant ? ` · ${i.variant}` : ""}
                  </div>
                </div>
                <div className="text-right font-display text-sm font-semibold whitespace-nowrap text-navy">
                  {i.qty} {UNIT_LABEL[i.unit]}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="space-y-6">
        <div className="rounded-3xl border bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-navy">Contact</h2>
            <button onClick={onBack} className="text-sm font-semibold text-brand">
              Edit
            </button>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3"><User className="size-4 text-muted-foreground" />{details.name} · {details.type}</li>
            {details.company ? <li className="flex gap-3"><Building2 className="size-4 text-muted-foreground" />{details.company}</li> : null}
            <li className="flex gap-3"><Phone className="size-4 text-muted-foreground" />{details.phone}</li>
            <li className="flex gap-3"><Mail className="size-4 text-muted-foreground" />{details.email}</li>
            <li className="flex gap-3"><MapPin className="size-4 text-muted-foreground" />{details.address}, {details.city}</li>
          </ul>
          {details.message ? <p className="mt-4 rounded-xl bg-muted p-3 text-sm text-slate-600">“{details.message}”</p> : null}
        </div>
        <div className="rounded-3xl bg-navy p-6 text-white">
          <div className="flex items-start gap-3">
            <WhatsAppIcon className="mt-0.5 size-6 shrink-0 text-whatsapp" />
            <p className="text-sm text-white/75">When you press send, your request goes straight to OptoTech's sales team on WhatsApp and into their dashboard.</p>
          </div>
          <Button
            size="lg"
            disabled={sending}
            onClick={() => {
              setSending(true)
              setTimeout(onSubmit, 1200)
            }}
            className="mt-5 h-12 w-full rounded-full bg-signal text-base hover:bg-signal/90"
          >
            {sending ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Sending…
              </>
            ) : (
              <>
                Send quote request <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

function Success({ quote, name }: { quote: QuoteT; name: string }) {
  const c = useContent("quote")
  const settings = useApp((s) => s.settings)
  const notification = useApp((s) => s.notifications.find((n) => n.title.includes(quote.id) && n.channel === "whatsapp"))
  return (
    <section className="relative min-h-svh overflow-hidden bg-navy-radial pt-28 pb-20 text-white">
      <div className="bg-grid absolute inset-0 opacity-30" />
      <Container className="relative max-w-5xl">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="relative flex size-20 items-center justify-center rounded-full bg-emerald-500">
              <span className="animate-pulse-ring absolute inset-0 rounded-full bg-emerald-400" />
              <Check className="relative size-10" strokeWidth={3} />
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8 font-display text-4xl font-semibold sm:text-5xl">
              {c("success.title")}
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-4 text-lg text-white/75">
              {c("success.body")}
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="glass mt-6 inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-sm">
              Reference <b className="font-display text-lg">{quote.id}</b>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 rounded-full bg-whatsapp px-6 text-white hover:bg-whatsapp/90">
                <a href={waLink(settings.whatsapp, `Hello OptoTech, this is ${name}. My quote reference is ${quote.id}.`)} target="_blank" rel="noreferrer">
                  <WhatsAppIcon className="size-5" /> Chat with us now
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link to="/products">Continue browsing</Link>
              </Button>
            </motion.div>
          </div>

          {/* WhatsApp phone mock */}
          <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.35, type: "spring", stiffness: 80 }} className="mx-auto w-full max-w-sm">
            <div className="overflow-hidden rounded-[2.5rem] border-8 border-slate-900 bg-[#efeae2] shadow-2xl">
              <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
                <img src="/brand/favicon.png" alt="" className="size-9 rounded-full bg-white p-1" />
                <div>
                  <div className="text-sm font-semibold">OptoTech Business</div>
                  <div className="text-[11px] text-white/70">{settings.whatsapp}</div>
                </div>
              </div>
              <div className="min-h-80 space-y-2 p-3 text-[13px] text-slate-800">
                <div className="mx-auto w-fit rounded-md bg-white/80 px-2 py-0.5 text-[10px] text-slate-500">TODAY</div>
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 }} className="ml-auto max-w-[88%] rounded-lg rounded-tr-none bg-[#d9fdd3] p-2.5 shadow-sm">
                  <div className="mb-1 text-[11px] font-semibold text-[#075E54]">🔔 New quote request {quote.id}</div>
                  <div className="whitespace-pre-line">{notification?.body ?? "New quote received."}</div>
                  <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                    {fmtTime(quote.createdAt)} <CheckCheck className="size-3.5 text-sky-500" />
                  </div>
                </motion.div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-white/55">Preview of the message delivered to OptoTech's business WhatsApp</p>
          </motion.div>
        </div>
      </Container>
    </section>
  )
}
