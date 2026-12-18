import { zodResolver } from "@hookform/resolvers/zod"
import { Building2, CheckCircle2, CircleDashed, Eye, EyeOff, KeyRound, Mail, MapPinned, Phone, Plug, Save, Send, Share2 } from "lucide-react"
import { useState } from "react"
import { useForm, type UseFormRegisterReturn } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { normalizePkPhone, PK_PHONE, WhatsAppGlyph } from "@/components/admin/core-ui"
import { PageHeader } from "@/components/admin/page-header"
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from "@/components/common/brand-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useApp } from "@/store/app-store"

const url = z.union([z.literal(""), z.url("Enter a full URL starting with https://")])

const schema = z.object({
  companyName: z.string().trim().min(2, "Required").max(100),
  tagline: z.string().trim().max(140),
  email: z.email("Enter a valid email"),
  phone: z.string().trim().min(7, "Required").max(30),
  address: z.string().trim().min(5, "Required").max(240),
  hours: z.string().trim().max(80),
  whatsapp: z.string().trim().regex(PK_PHONE, "Use a Pakistani mobile number, e.g. +92 331 8588509"),
  leadEmail: z.email("Enter a valid email"),
  socials: z.object({ facebook: url, instagram: url, linkedin: url, youtube: url }),
  integrations: z.object({
    whatsappToken: z.string(),
    whatsappPhoneId: z.string(),
    facebookToken: z.string(),
    instagramToken: z.string(),
    linkedinToken: z.string(),
    youtubeKey: z.string(),
    googleMapsKey: z.string(),
  }),
})
type FormValues = z.infer<typeof schema>

function SecretInput({ id, reg, placeholder }: { id: string; reg: UseFormRegisterReturn; placeholder?: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input id={id} type={show ? "text" : "password"} autoComplete="off" placeholder={placeholder ?? "Paste key provided by OptoTech"} className="pr-10 font-mono text-xs" {...reg} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground" aria-label={show ? "Hide" : "Show"}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

function Status({ ok }: { ok: boolean }) {
  return ok ? (
    <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700">
      <CheckCircle2 /> Connected
    </Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground">
      <CircleDashed /> Not connected
    </Badge>
  )
}

export default function Settings() {
  const settings = useApp((s) => s.settings)
  const updateSettings = useApp((s) => s.updateSettings)
  const notify = useApp((s) => s.notify)
  const form = useForm<FormValues>({ resolver: zodResolver(schema), values: settings })
  const e = form.formState.errors
  const integ = form.watch("integrations")

  const onSubmit = form.handleSubmit(
    (v) => {
      updateSettings({ ...v, whatsapp: normalizePkPhone(v.whatsapp) })
      toast.success("Settings saved", { description: "New quote requests will use these details right away." })
    },
    () => toast.error("Please fix the highlighted fields"),
  )

  const sendTest = () => {
    const to = form.getValues("whatsapp")
    notify({ channel: "whatsapp", to, toName: "OptoTech Business", title: "Test message", body: "✅ This is a test from the OptoTech dashboard. Quote requests and delivery alerts will arrive on this number.", kind: "system" })
    toast.success(`Test WhatsApp sent to ${to}`, { description: "See it in the WhatsApp Log." })
  }

  const apis: { key: keyof FormValues["integrations"]; label: string; hint: string; icon: React.ReactNode }[] = [
    { key: "whatsappToken", label: "WhatsApp Cloud API token", hint: "Meta Business → WhatsApp → API setup", icon: <WhatsAppGlyph className="size-5 text-[#25D366]" /> },
    { key: "whatsappPhoneId", label: "WhatsApp phone number ID", hint: "The sender number registered with Meta", icon: <WhatsAppGlyph className="size-5 text-[#25D366]" /> },
    { key: "facebookToken", label: "Facebook Page access token", hint: "Used to publish posts to your Page", icon: <FacebookIcon className="size-5 text-[#1877F2]" /> },
    { key: "instagramToken", label: "Instagram Graph API token", hint: "Instagram Business account linked to the Page", icon: <InstagramIcon className="size-5 text-[#E4405F]" /> },
    { key: "linkedinToken", label: "LinkedIn organisation token", hint: "Company page posting permission", icon: <LinkedinIcon className="size-5 text-[#0A66C2]" /> },
    { key: "youtubeKey", label: "YouTube Data API key", hint: "For uploading videos to your channel", icon: <YoutubeIcon className="size-5 text-[#FF0000]" /> },
    { key: "googleMapsKey", label: "Google Maps API key", hint: "Places search, routes and live tracking", icon: <MapPinned className="size-5 text-brand" /> },
  ]

  return (
    <form onSubmit={onSubmit}>
      <PageHeader
        title="Business Settings"
        description="Company details shown on the website and where new leads are sent."
        actions={
          <Button type="submit" disabled={!form.formState.isDirty}>
            <Save /> Save changes
          </Button>
        }
      />
      <Tabs defaultValue="business">
        <TabsList className="no-scrollbar w-full justify-start overflow-x-auto sm:w-fit">
          <TabsTrigger value="business">
            <Building2 /> Business
          </TabsTrigger>
          <TabsTrigger value="leads">
            <Send /> Lead routing
          </TabsTrigger>
          <TabsTrigger value="social">
            <Share2 /> Social links
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Plug /> Integrations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="business" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Business details</CardTitle>
              <CardDescription>Used in the website header, footer, contact page and emails.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className="grid gap-5 md:grid-cols-2">
                <Field data-invalid={!!e.companyName}>
                  <FieldLabel htmlFor="companyName">Company name</FieldLabel>
                  <Input id="companyName" aria-invalid={!!e.companyName} {...form.register("companyName")} />
                  <FieldError errors={[e.companyName]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="tagline">Tagline</FieldLabel>
                  <Input id="tagline" {...form.register("tagline")} />
                </Field>
                <Field data-invalid={!!e.email}>
                  <FieldLabel htmlFor="email">
                    <Mail className="size-3.5" /> Public email
                  </FieldLabel>
                  <Input id="email" type="email" aria-invalid={!!e.email} {...form.register("email")} />
                  <FieldError errors={[e.email]} />
                </Field>
                <Field data-invalid={!!e.phone}>
                  <FieldLabel htmlFor="phone">
                    <Phone className="size-3.5" /> Public phone
                  </FieldLabel>
                  <Input id="phone" aria-invalid={!!e.phone} {...form.register("phone")} />
                  <FieldError errors={[e.phone]} />
                </Field>
                <Field data-invalid={!!e.address} className="md:col-span-2">
                  <FieldLabel htmlFor="address">Address</FieldLabel>
                  <Textarea id="address" rows={2} aria-invalid={!!e.address} {...form.register("address")} />
                  <FieldError errors={[e.address]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="hours">Working hours</FieldLabel>
                  <Input id="hours" {...form.register("hours")} />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leads" className="mt-4 space-y-4">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#075e54] to-[#128C7E] p-5 text-white sm:p-6">
            <WhatsAppGlyph className="absolute -right-6 -bottom-6 size-40 opacity-10" />
            <div className="flex items-center gap-2 text-sm font-medium text-white/80">
              <WhatsAppGlyph className="size-5" /> Lead routing
            </div>
            <p className="mt-2 max-w-xl font-display text-xl font-semibold sm:text-2xl">Every quote request is saved in the dashboard and sent instantly to this WhatsApp number.</p>
            <p className="mt-2 max-w-xl text-sm text-white/75">The message includes the client's name, company, phone, email, city and every product with quantity — so your team can reply straight from WhatsApp.</p>
          </div>
          <Card>
            <CardContent className="pt-6">
              <FieldGroup className="grid gap-5 md:grid-cols-2">
                <Field data-invalid={!!e.whatsapp}>
                  <FieldLabel htmlFor="whatsapp">Business WhatsApp number</FieldLabel>
                  <Input id="whatsapp" inputMode="tel" aria-invalid={!!e.whatsapp} {...form.register("whatsapp")} />
                  <FieldError errors={[e.whatsapp]} />
                  <FieldDescription>Receives quote requests, ride-started and delivered alerts.</FieldDescription>
                </Field>
                <Field data-invalid={!!e.leadEmail}>
                  <FieldLabel htmlFor="leadEmail">Sales inbox (email copy)</FieldLabel>
                  <Input id="leadEmail" type="email" aria-invalid={!!e.leadEmail} {...form.register("leadEmail")} />
                  <FieldError errors={[e.leadEmail]} />
                  <FieldDescription>A copy of each request is emailed here as a backup.</FieldDescription>
                </Field>
              </FieldGroup>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={sendTest}>
                  <WhatsAppGlyph /> Send test WhatsApp
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="social" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Social profiles</CardTitle>
              <CardDescription>Linked from the website footer and contact page.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className="grid gap-5 md:grid-cols-2">
                {(
                  [
                    ["facebook", "Facebook", <FacebookIcon key="f" className="size-4 text-[#1877F2]" />],
                    ["instagram", "Instagram", <InstagramIcon key="i" className="size-4 text-[#E4405F]" />],
                    ["linkedin", "LinkedIn", <LinkedinIcon key="l" className="size-4 text-[#0A66C2]" />],
                    ["youtube", "YouTube", <YoutubeIcon key="y" className="size-4 text-[#FF0000]" />],
                  ] as const
                ).map(([k, label, icon]) => (
                  <Field key={k} data-invalid={!!e.socials?.[k]}>
                    <FieldLabel htmlFor={`s-${k}`}>
                      {icon} {label}
                    </FieldLabel>
                    <Input id={`s-${k}`} aria-invalid={!!e.socials?.[k]} {...form.register(`socials.${k}`)} />
                    <FieldError errors={[e.socials?.[k]]} />
                  </Field>
                ))}
              </FieldGroup>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="size-4" /> API keys
              </CardTitle>
              <CardDescription>OptoTech will provide these credentials. They're stored encrypted on the server and never shown on the website.</CardDescription>
            </CardHeader>
            <CardContent className="divide-y">
              {apis.map((a) => (
                <div key={a.key} className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background">{a.icon}</span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        {a.label} <Status ok={!!integ?.[a.key]} />
                      </div>
                      <div className="text-xs text-muted-foreground">{a.hint}</div>
                    </div>
                  </div>
                  <SecretInput id={a.key} reg={form.register(`integrations.${a.key}`)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <div className="sticky bottom-4 z-10 mt-6 flex justify-end sm:hidden">
        <Button type="submit" size="lg" className="shadow-lg" disabled={!form.formState.isDirty}>
          <Save /> Save changes
        </Button>
      </div>
    </form>
  )
}
