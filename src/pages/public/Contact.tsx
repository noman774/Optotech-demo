import { zodResolver } from "@hookform/resolvers/zod"
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { MapView } from "@/components/common/map-view"
import { WhatsAppIcon } from "@/components/public/PublicLayout"
import { Container, Reveal, SectionHeader } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { telLink, waLink } from "@/lib/format"
import { useApp } from "@/store/app-store"

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  phone: z.string().trim().regex(/^(\+92|0)?\s?3\d{2}[\s-]?\d{7}$/, "Enter a valid mobile number"),
  email: z.email("Enter a valid email"),
  topic: z.string().min(1, "Choose a topic"),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(1000),
})
type Values = z.infer<typeof schema>

const FAQ = [
  { q: "What is your typical lead time?", a: "Standard designs from stock ship in 2–5 working days. Custom fibre counts, printing or drum lengths usually take 2–3 weeks depending on volume." },
  { q: "Do you deliver outside Hattar?", a: "Yes — we deliver nationwide with our own fleet and partner couriers. Every consignment is tracked by a named delivery officer." },
  { q: "Can I get test reports with my order?", a: "Every drum ships with its OTDR report, and full type-test certificates are available on request." },
  { q: "Do you make custom cables?", a: "Yes. Tell us the fibre count, sheath material and colour, strength member, printing and drum length — our engineers will propose a design." },
]

export default function Contact() {
  const settings = useApp((s) => s.settings)
  const notify = useApp((s) => s.notify)
  const [sent, setSent] = useState(false)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", phone: "", email: "", topic: "", message: "" } })
  const e = form.formState.errors

  const onSubmit = (v: Values) => {
    notify({ channel: "whatsapp", to: settings.whatsapp, toName: "OptoTech Business", title: `Website enquiry — ${v.topic}`, body: `${v.name} (${v.phone}, ${v.email})\n\n${v.message}`, kind: "lead" })
    toast.success("Message sent", { description: "Our team will reply shortly." })
    setSent(true)
    form.reset()
  }

  const cards = [
    { icon: Phone, t: "Call us", v: settings.phone, href: telLink(settings.phone) },
    { icon: WhatsAppIcon, t: "WhatsApp", v: settings.whatsapp, href: waLink(settings.whatsapp) },
    { icon: Mail, t: "Email", v: settings.email, href: `mailto:${settings.email}` },
    { icon: Clock, t: "Hours", v: settings.hours },
  ]

  return (
    <>
      <VideoHero page="contact" />
      <section className="relative z-10 -mt-10 bg-transparent">
        <Container className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon: I, t, v, href }, i) => (
            <Reveal key={t} delay={i * 0.05}>
              <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex h-full items-center gap-4 rounded-2xl border bg-white p-5 shadow-lg shadow-navy/5 transition hover:-translate-y-1">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <I className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">{t}</span>
                  <span className="block truncate font-semibold text-navy">{v}</span>
                </span>
              </a>
            </Reveal>
          ))}
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="rounded-[2rem] border p-6 sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-navy sm:text-3xl">Send us a message</h2>
            <p className="mt-1 text-muted-foreground">For product quotes, use the <a href="/quote" className="font-semibold text-brand">quote builder</a> — it's faster.</p>
            {sent ? <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Thanks! Your message reached our team on WhatsApp. We'll be in touch shortly.</div> : null}
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6">
              <FieldGroup>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={!!e.name}>
                    <FieldLabel htmlFor="c-name">Name</FieldLabel>
                    <Input id="c-name" {...form.register("name")} aria-invalid={!!e.name} />
                    <FieldError errors={[e.name]} />
                  </Field>
                  <Field data-invalid={!!e.phone}>
                    <FieldLabel htmlFor="c-phone">Mobile</FieldLabel>
                    <Input id="c-phone" type="tel" placeholder="0300 1234567" {...form.register("phone")} aria-invalid={!!e.phone} />
                    <FieldError errors={[e.phone]} />
                  </Field>
                  <Field data-invalid={!!e.email}>
                    <FieldLabel htmlFor="c-email">Email</FieldLabel>
                    <Input id="c-email" type="email" {...form.register("email")} aria-invalid={!!e.email} />
                    <FieldError errors={[e.email]} />
                  </Field>
                  <Controller
                    control={form.control}
                    name="topic"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Topic</FieldLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="w-full" aria-invalid={fieldState.invalid}>
                            <SelectValue placeholder="Select a topic" />
                          </SelectTrigger>
                          <SelectContent>
                            {["Product information", "Custom cable design", "Field services", "Delivery & orders", "Careers", "Other"].map((t) => (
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
                </div>
                <Field data-invalid={!!e.message}>
                  <FieldLabel htmlFor="c-msg">Message</FieldLabel>
                  <Textarea id="c-msg" rows={5} {...form.register("message")} aria-invalid={!!e.message} />
                  <FieldError errors={[e.message]} />
                </Field>
              </FieldGroup>
              <Button type="submit" size="lg" className="mt-6 h-12 w-full rounded-full bg-brand text-base sm:w-auto sm:px-8">
                Send message <Send className="size-4" />
              </Button>
            </form>
          </div>
          <div className="space-y-6">
            <MapView className="h-80 rounded-[2rem]" center={[settings.mapLat, settings.mapLng]} zoom={12} scrollWheelZoom={false} markers={[{ id: "hq", pos: [settings.mapLat, settings.mapLng], kind: "drop", label: "OptoTech Factory" }]} />
            <div className="flex gap-4 rounded-2xl bg-muted/50 p-5">
              <MapPin className="mt-0.5 size-5 shrink-0 text-signal" />
              <div>
                <div className="font-semibold text-navy">Factory & head office</div>
                <p className="text-sm text-muted-foreground">{settings.address}</p>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${settings.mapLat},${settings.mapLng}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-brand">
                  Get directions →
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-muted/40 py-16 sm:py-24">
        <Container className="max-w-3xl">
          <SectionHeader eyebrow="FAQ" title="Common questions" align="center" />
          <Accordion type="single" collapsible className="mt-10 rounded-2xl border bg-white px-5">
            {FAQ.map((f, i) => (
              <AccordionItem key={i} value={`f${i}`}>
                <AccordionTrigger className="text-left text-base font-semibold text-navy">{f.q}</AccordionTrigger>
                <AccordionContent className="text-slate-600">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </section>
    </>
  )
}
