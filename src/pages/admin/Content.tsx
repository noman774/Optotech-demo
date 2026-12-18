import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronRight, ExternalLink, FileVideo, ImageIcon, Info, Link2, RotateCcw, Save, Type, Upload } from "lucide-react"
import { motion } from "motion/react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { PageHeader } from "@/components/admin/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { CONTENT_DEFAULTS, CONTENT_PAGES, type ContentField, type ContentPage, type ContentSection } from "@/data/content"
import { imageToDataUrl, videoToObjectUrl } from "@/lib/upload"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

function schemaFor(section: ContentSection) {
  const shape: Record<string, z.ZodString> = {}
  section.fields.forEach((f) => {
    if (f.type === "text") shape[f.key] = z.string().trim().min(1, `${f.label} is required`).max(160, "Keep it under 160 characters")
    else if (f.type === "textarea") shape[f.key] = z.string().trim().min(1, `${f.label} is required`).max(1200, "Keep it under 1200 characters")
    else shape[f.key] = z.string().min(1, `Add ${f.type === "image" ? "an image" : "a video"}`)
  })
  return z.object(shape)
}

function MediaInput({ field, value, onChange, invalid }: { field: ContentField; value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [showUrl, setShowUrl] = useState(false)
  const isVideo = field.type === "video"
  const onFile = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      onChange(isVideo ? videoToObjectUrl(file) : await imageToDataUrl(file))
      toast.success(`${isVideo ? "Video" : "Image"} ready — click Save to publish`)
    } catch {
      toast.error("Couldn't read that file")
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-muted/30", invalid && "border-destructive")}>
      <div className="relative aspect-video bg-navy">
        {value ? (
          isVideo ? (
            <video key={value} src={value} className="h-full w-full object-cover" autoPlay muted loop playsInline />
          ) : (
            <img src={value} alt="" className="h-full w-full object-cover" />
          )
        ) : (
          <div className="flex h-full items-center justify-center text-white/50">{isVideo ? <FileVideo className="size-8" /> : <ImageIcon className="size-8" />}</div>
        )}
        <Badge className="absolute top-2 left-2 bg-black/60 text-white backdrop-blur">{isVideo ? "Video" : "Image"}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2 p-2.5">
        <input ref={fileRef} type="file" accept={isVideo ? "video/mp4,video/webm" : "image/*"} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <Button type="button" size="sm" variant="secondary" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Upload /> {busy ? "Processing…" : `Replace ${isVideo ? "video" : "image"}`}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setShowUrl((s) => !s)}>
          <Link2 /> Paste URL
        </Button>
      </div>
      {showUrl ? (
        <div className="px-2.5 pb-2.5">
          <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={isVideo ? "https://…/video.mp4" : "https://…/image.jpg"} className="text-xs" />
        </div>
      ) : null}
      {isVideo ? <p className="px-2.5 pb-2.5 text-[11px] text-muted-foreground">Demo: uploaded videos play for this session only. In production they're stored and compressed on the server.</p> : null}
    </div>
  )
}

function SectionEditor({ page, section, highlight }: { page: ContentPage; section: ContentSection; highlight: boolean }) {
  const content = useApp((s) => s.content)
  const setContent = useApp((s) => s.setContent)
  const resetContent = useApp((s) => s.resetContent)
  const ref = useRef<HTMLDivElement>(null)
  const keys = section.fields.map((f) => `${page.id}.${section.id}.${f.key}`)
  const values = useMemo(() => Object.fromEntries(section.fields.map((f) => [f.key, content[`${page.id}.${section.id}.${f.key}`] ?? f.default])), [content, page.id, section])
  const schema = useMemo(() => schemaFor(section), [section])
  const form = useForm<Record<string, string>>({ resolver: zodResolver(schema), defaultValues: values })

  useEffect(() => {
    form.reset(values)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values])

  useEffect(() => {
    if (highlight) setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 250)
  }, [highlight])

  const onSubmit = form.handleSubmit((data) => {
    Object.entries(data).forEach(([k, v]) => setContent(`${page.id}.${section.id}.${k}`, v))
    toast.success(`${section.name} saved`, { description: "Changes are live on the website.", action: { label: "View", onClick: () => window.open(page.path, "_blank") } })
  })

  const texts = section.fields.filter((f) => f.type === "text" || f.type === "textarea")
  const media = section.fields.filter((f) => f.type === "image" || f.type === "video")

  return (
    <motion.div ref={ref} id={`sec-${section.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="scroll-mt-20">
      <Card className={cn("transition-shadow", highlight && "ring-2 ring-signal/60 shadow-lg")}>
        <form onSubmit={onSubmit}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {section.name}
              {highlight ? <Badge className="bg-signal text-white">Opened from website</Badge> : null}
            </CardTitle>
            <CardDescription>
              {section.description ?? `${texts.length} text field${texts.length === 1 ? "" : "s"}${media.length ? ` · ${media.length} media` : ""}`}
            </CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <a href={page.path} target="_blank" rel="noreferrer">
                  <ExternalLink /> <span className="hidden sm:inline">View on site</span>
                </a>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className={cn("grid gap-6", media.length && texts.length ? "lg:grid-cols-[1fr_minmax(0,360px)]" : "")}>
              {texts.length ? (
                <FieldGroup className={cn(texts.length > 4 && "md:grid md:grid-cols-2 md:gap-x-5")}>
                  {texts.map((f) => {
                    const err = form.formState.errors[f.key]
                    return (
                      <Field key={f.key} data-invalid={!!err} className={cn(f.type === "textarea" && texts.length > 4 && "md:col-span-2")}>
                        <FieldLabel htmlFor={`${section.id}-${f.key}`}>
                          <Type className="size-3.5 text-muted-foreground" /> {f.label}
                        </FieldLabel>
                        {f.type === "textarea" ? (
                          <Textarea id={`${section.id}-${f.key}`} rows={3} aria-invalid={!!err} {...form.register(f.key)} />
                        ) : (
                          <Input id={`${section.id}-${f.key}`} aria-invalid={!!err} {...form.register(f.key)} />
                        )}
                        <FieldError errors={[err as { message?: string } | undefined]} />
                      </Field>
                    )
                  })}
                </FieldGroup>
              ) : null}
              {media.length ? (
                <div className={cn("grid gap-4", !texts.length && "sm:grid-cols-2 xl:grid-cols-3")}>
                  {media.map((f) => (
                    <Field key={f.key} data-invalid={!!form.formState.errors[f.key]}>
                      <FieldLabel>{f.label}</FieldLabel>
                      <Controller control={form.control} name={f.key} render={({ field }) => <MediaInput field={f} value={field.value} onChange={field.onChange} invalid={!!form.formState.errors[f.key]} />} />
                      <FieldError errors={[form.formState.errors[f.key] as { message?: string } | undefined]} />
                    </Field>
                  ))}
                </div>
              ) : null}
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap justify-between gap-2 border-t pt-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                resetContent(keys)
                toast("Section reset to the original design copy")
              }}
            >
              <RotateCcw /> Reset to default
            </Button>
            <div className="flex gap-2">
              <Button type="button" variant="outline" disabled={!form.formState.isDirty} onClick={() => form.reset(values)}>
                Discard
              </Button>
              <Button type="submit" disabled={!form.formState.isDirty}>
                <Save /> Save section
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  )
}

export default function Content() {
  const [params, setParams] = useSearchParams()
  const pageId = params.get("page") ?? "home"
  const sectionId = params.get("section")
  const page = CONTENT_PAGES.find((p) => p.id === pageId) ?? CONTENT_PAGES[0]
  const content = useApp((s) => s.content)

  const fieldCount = (p: ContentPage) => p.sections.reduce((n, s) => n + s.fields.length, 0)
  const selectPage = (id: string) => setParams({ page: id })

  return (
    <div>
      <PageHeader title="Website Content" description="Edit the text, images and videos shown on every public page." />
      <Alert className="mb-6 border-brand/20 bg-brand/5">
        <Info className="text-brand" />
        <AlertTitle>Layout is fixed by design — everything inside it is yours to change.</AlertTitle>
        <AlertDescription>
          Pick a page, edit any section and save. Tip: switch on <span className="font-medium text-foreground">“Edit on website”</span> in the top bar, then click the red Edit button on any section of the live site to jump straight here.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Mobile page select */}
        <div className="lg:hidden">
          <Select value={page.id} onValueChange={selectPage}>
            <SelectTrigger className="w-full bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTENT_PAGES.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name} · {p.sections.length} sections
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-xl border bg-card p-2">
            <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Pages</div>
            {CONTENT_PAGES.map((p) => {
              const active = p.id === page.id
              const edited = Object.entries(content).some(([k, v]) => k.startsWith(p.id + ".") && v !== CONTENT_DEFAULTS[k])
              return (
                <button key={p.id} onClick={() => selectPage(p.id)} className={cn("group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition", active ? "bg-navy text-white" : "hover:bg-muted")}>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{p.name}</div>
                    <div className={cn("text-xs", active ? "text-white/60" : "text-muted-foreground")}>
                      {p.sections.length} sections · {fieldCount(p)} fields{edited ? " · edited" : ""}
                    </div>
                  </div>
                  <ChevronRight className={cn("size-4 transition", active ? "text-white" : "text-muted-foreground opacity-0 group-hover:opacity-100")} />
                </button>
              )
            })}
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-navy">{page.name}</h2>
              <p className="text-sm text-muted-foreground">
                <a href={page.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-brand">
                  optotechcables.com{page.path} <ExternalLink className="size-3" />
                </a>
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {page.sections.map((s) => (
                <Button key={s.id} variant={s.id === sectionId ? "default" : "outline"} size="xs" onClick={() => setParams({ page: page.id, section: s.id })}>
                  {s.name.replace(" (video background)", "")}
                </Button>
              ))}
            </div>
          </div>
          {page.sections.map((s) => (
            <SectionEditor key={`${page.id}-${s.id}`} page={page} section={s} highlight={s.id === sectionId} />
          ))}
        </div>
      </div>
    </div>
  )
}
