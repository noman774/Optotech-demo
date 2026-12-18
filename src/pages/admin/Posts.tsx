import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "motion/react"
import { AlertCircle, CalendarClock, Check, Copy, Eye, FileText, Globe, ImagePlus, Link2, Loader2, MoreHorizontal, PencilLine, Plus, Send, Trash2, Upload, Video } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { EmptyState, PLATFORMS, PlatformBadge, PlatformIcon, platformMeta } from "@/components/admin/ops-shared"
import { PageHeader } from "@/components/admin/page-header"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { fmtDate, fmtDateTime } from "@/lib/format"
import type { Platform, Post } from "@/lib/types"
import { imageToDataUrl, isVideoUrl, videoToObjectUrl } from "@/lib/upload"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

type TabId = "all" | Platform | "drafts" | "scheduled"

const schema = z
  .object({
    title: z.string().trim().min(3, "Give the post a title (min 3 characters)").max(120),
    caption: z.string().max(2200, "Captions can be up to 2,200 characters"),
    mediaType: z.enum(["image", "video"]),
    mediaUrl: z.string().min(1, "Upload an image or video, or paste a link"),
    platforms: z.array(z.enum(["facebook", "instagram", "linkedin", "youtube"])),
    tags: z.string(),
    showOnWebsite: z.boolean(),
    mode: z.enum(["now", "schedule", "draft"]),
    scheduleDate: z.string(),
    scheduleTime: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.platforms.includes("youtube") && v.mediaType !== "video") ctx.addIssue({ code: "custom", path: ["platforms"], message: "YouTube needs a video — upload a video or untick YouTube." })
    if (v.mode !== "draft" && v.platforms.length === 0) ctx.addIssue({ code: "custom", path: ["platforms"], message: "Pick at least one platform to publish to." })
    if (v.mode === "schedule") {
      if (!v.scheduleDate) ctx.addIssue({ code: "custom", path: ["scheduleDate"], message: "Choose a date" })
      else if (new Date(`${v.scheduleDate}T${v.scheduleTime || "09:00"}`).getTime() < Date.now()) ctx.addIssue({ code: "custom", path: ["scheduleDate"], message: "Schedule must be in the future" })
    }
  })

type FormValues = z.infer<typeof schema>

const emptyValues = (): FormValues => ({ title: "", caption: "", mediaType: "image", mediaUrl: "", platforms: ["facebook", "instagram", "linkedin"], tags: "", showOnWebsite: true, mode: "now", scheduleDate: "", scheduleTime: "10:00" })

const toValues = (p: Post): FormValues => ({
  title: p.title,
  caption: p.caption,
  mediaType: p.mediaType,
  mediaUrl: p.mediaUrl,
  platforms: p.platforms,
  tags: p.tags.join(", "),
  showOnWebsite: p.showOnWebsite,
  mode: p.status === "scheduled" ? "schedule" : p.status === "draft" ? "draft" : "now",
  scheduleDate: p.scheduledAt ? p.scheduledAt.slice(0, 10) : "",
  scheduleTime: p.scheduledAt ? new Date(p.scheduledAt).toTimeString().slice(0, 5) : "10:00",
})

const fmtReach = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))
const newId = () => `post-${Math.random().toString(36).slice(2, 8)}`

export default function Posts() {
  const posts = useApp((s) => s.posts)
  const deletePost = useApp((s) => s.deletePost)
  const upsertPost = useApp((s) => s.upsertPost)
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<TabId>("all")
  const [editing, setEditing] = useState<Post | null>(null)
  const [open, setOpen] = useState(false)
  const [toDelete, setToDelete] = useState<Post | null>(null)
  const [publishing, setPublishing] = useState<Post | null>(null)

  useEffect(() => {
    if (params.get("new") === "1") {
      setEditing(null)
      setOpen(true)
      params.delete("new")
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const sharedOn = (p: Post, pl: Platform) => p.shares.some((s) => s.platform === pl && s.status === "shared")
  const filters: Record<TabId, (p: Post) => boolean> = {
    all: () => true,
    facebook: (p) => sharedOn(p, "facebook"),
    instagram: (p) => sharedOn(p, "instagram"),
    linkedin: (p) => sharedOn(p, "linkedin"),
    youtube: (p) => sharedOn(p, "youtube"),
    drafts: (p) => p.status === "draft",
    scheduled: (p) => p.status === "scheduled",
  }
  const visible = posts.filter(filters[tab])
  const tabs: { id: TabId; label: string; icon?: React.ReactNode }[] = [
    { id: "all", label: "All posts" },
    ...PLATFORMS.map((p) => ({ id: p.id as TabId, label: p.name, icon: <PlatformIcon platform={p.id} className="size-3.5" /> })),
    { id: "scheduled", label: "Scheduled", icon: <CalendarClock className="size-3.5" /> },
    { id: "drafts", label: "Drafts", icon: <FileText className="size-3.5" /> },
  ]

  const totalReach = posts.reduce((a, p) => a + p.shares.reduce((b, s) => b + (s.reach ?? 0), 0), 0)

  const openCreate = () => {
    setEditing(null)
    setOpen(true)
  }

  return (
    <div>
      <PageHeader
        title="Posts"
        description="Create a post once and share it to Facebook, Instagram, LinkedIn and YouTube. Website posts also appear on the News page."
        actions={
          <Button className="h-9 px-3.5" onClick={openCreate}>
            <Plus className="size-4" /> Create post
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Published", value: posts.filter((p) => p.status === "published").length },
          { label: "Scheduled", value: posts.filter((p) => p.status === "scheduled").length },
          { label: "Drafts", value: posts.filter((p) => p.status === "draft").length },
          { label: "Total reach", value: fmtReach(totalReach) },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border bg-card px-4 py-3">
            <div className="text-xs text-muted-foreground">{s.label}</div>
            <div className="font-display text-2xl font-semibold text-navy">{s.value}</div>
          </div>
        ))}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="mb-5">
        <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
          <TabsList className="w-max">
            {tabs.map((t) => (
              <TabsTrigger key={t.id} value={t.id} className="gap-1.5 px-3">
                {t.icon}
                {t.label}
                <span className="ml-0.5 rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground tabular-nums">{posts.filter(filters[t.id]).length}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      {visible.length === 0 ? (
        <EmptyState icon={Send} title="No posts here yet">
          {tab === "all" ? "Create your first post and share it everywhere in one click." : "Posts shared to this channel will show up here."}
          <div className="mt-4">
            <Button onClick={openCreate}>
              <Plus className="size-4" /> Create post
            </Button>
          </div>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <motion.div key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                <PostCard
                  post={p}
                  onEdit={() => {
                    setEditing(p)
                    setOpen(true)
                  }}
                  onShare={() => {
                    if (!p.platforms.length) {
                      toast.error("Choose at least one platform first", { description: "Edit the post and tick the channels to share on." })
                      return
                    }
                    if (p.platforms.includes("youtube") && p.mediaType !== "video") {
                      toast.error("YouTube needs a video", { description: "Edit the post to add a video or untick YouTube." })
                      return
                    }
                    setPublishing(p)
                  }}
                  onDuplicate={() => {
                    upsertPost({ ...p, id: newId(), title: `${p.title} (copy)`, shares: [], status: "draft", createdAt: new Date().toISOString(), scheduledAt: undefined })
                    toast.success("Post duplicated as a draft")
                  }}
                  onDelete={() => setToDelete(p)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <PostDialog
        open={open}
        onOpenChange={setOpen}
        post={editing}
        onPublishNow={(p) => {
          setOpen(false)
          setPublishing(p)
        }}
      />

      <PublishDialog post={publishing} onDone={() => setPublishing(null)} />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{toDelete?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>The post is removed from the dashboard and the website News page. Copies already published on social networks stay there until removed on each platform.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (toDelete) deletePost(toDelete.id)
                toast.success("Post deleted")
                setToDelete(null)
              }}
            >
              Delete post
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function PostMedia({ post, className }: { post: Pick<Post, "mediaType" | "mediaUrl" | "title">; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  if (!post.mediaUrl)
    return (
      <div className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)}>
        <ImagePlus className="size-8" />
      </div>
    )
  if (post.mediaType === "video")
    return (
      <div className={cn("relative bg-black", className)} onMouseEnter={() => ref.current?.play().catch(() => {})} onMouseLeave={() => ref.current?.pause()}>
        <video ref={ref} src={post.mediaUrl} muted loop playsInline preload="metadata" className="h-full w-full object-cover" />
        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
          <Video className="size-3" /> Video
        </span>
      </div>
    )
  return <img src={post.mediaUrl} alt={post.title} className={cn("object-cover", className)} loading="lazy" />
}

function PostCard({ post, onEdit, onShare, onDuplicate, onDelete }: { post: Post; onEdit: () => void; onShare: () => void; onDuplicate: () => void; onDelete: () => void }) {
  const reach = post.shares.reduce((a, s) => a + (s.reach ?? 0), 0)
  const allPlatforms = Array.from(new Set([...post.platforms, ...post.shares.map((s) => s.platform)]))
  const failed = post.shares.filter((s) => s.status === "failed")
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition hover:shadow-md">
      <div className="relative">
        <PostMedia post={post} className="aspect-[16/10] w-full" />
        <div className="absolute top-2 right-2 flex gap-1.5">
          {post.status === "draft" ? <Badge className="bg-white/90 text-slate-700">Draft</Badge> : null}
          {post.status === "scheduled" ? (
            <Badge className="bg-amber-400 text-amber-950">
              <CalendarClock className="size-3" /> {post.scheduledAt ? fmtDateTime(post.scheduledAt) : "Scheduled"}
            </Badge>
          ) : null}
        </div>
        {post.showOnWebsite ? (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-navy/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
            <Globe className="size-3" /> On website
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 font-display font-semibold text-navy">{post.title}</h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="-mt-1 -mr-1 shrink-0" aria-label="Post actions">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <PencilLine className="size-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onShare}>
                <Send className="size-4" /> Share now
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy className="size-4" /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 className="size-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{post.caption || "No caption"}</p>
        {post.tags.length ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {post.tags.map((t) => (
              <span key={t} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
                #{t}
              </span>
            ))}
          </div>
        ) : null}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t pt-3">
            <div className="flex items-center gap-1">
              {allPlatforms.length === 0 ? <span className="text-xs text-muted-foreground">No channels selected</span> : null}
              {allPlatforms.map((pl) => {
                const share = post.shares.find((s) => s.platform === pl)
                return (
                  <span key={pl} className="relative" title={`${platformMeta(pl).name}: ${share ? share.status : "not shared yet"}`}>
                    <PlatformBadge platform={pl} className={cn(!share && "opacity-40 grayscale")} />
                    {share ? (
                      <span className={cn("absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full ring-2 ring-card", share.status === "shared" ? "bg-emerald-500" : share.status === "failed" ? "bg-destructive" : "bg-amber-400")}>
                        {share.status === "shared" ? <Check className="size-2.5 text-white" strokeWidth={4} /> : <span className="text-[8px] font-bold text-white">!</span>}
                      </span>
                    ) : null}
                  </span>
                )
              })}
            </div>
            <div className="text-right text-xs text-muted-foreground">
              {reach ? (
                <div className="flex items-center justify-end gap-1 font-medium text-navy">
                  <Eye className="size-3.5" /> {fmtReach(reach)}
                </div>
              ) : null}
              <div>{fmtDate(post.createdAt)}</div>
            </div>
          </div>
          {failed.length ? (
            <button type="button" onClick={onShare} className="mt-2 flex w-full items-center gap-1.5 rounded-md bg-destructive/10 px-2 py-1 text-left text-xs text-destructive">
              <AlertCircle className="size-3.5 shrink-0" /> Sharing failed on {failed.map((s) => platformMeta(s.platform).name).join(", ")} — tap to retry
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function PostDialog({ open, onOpenChange, post, onPublishNow }: { open: boolean; onOpenChange: (o: boolean) => void; post: Post | null; onPublishNow: (p: Post) => void }) {
  const upsertPost = useApp((s) => s.upsertPost)
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: emptyValues() })
  const { control, register, handleSubmit, setValue, reset, formState } = form
  const [urlMode, setUrlMode] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      reset(post ? toValues(post) : emptyValues())
      setUrlMode(false)
    }
  }, [open, post, reset])

  const v = useWatch({ control })
  const captionLen = v.caption?.length ?? 0

  const onFile = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      if (file.type.startsWith("video/")) {
        setValue("mediaType", "video", { shouldValidate: true })
        setValue("mediaUrl", videoToObjectUrl(file), { shouldValidate: true })
      } else {
        setValue("mediaType", "image", { shouldValidate: true })
        setValue("mediaUrl", await imageToDataUrl(file), { shouldValidate: true })
      }
    } catch {
      toast.error("Could not read that file")
    } finally {
      setUploading(false)
    }
  }

  const submit = (values: FormValues) => {
    const base: Post = {
      id: post?.id ?? newId(),
      title: values.title.trim(),
      caption: values.caption,
      mediaType: values.mediaType,
      mediaUrl: values.mediaUrl,
      platforms: values.platforms,
      tags: values.tags.split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean),
      showOnWebsite: values.showOnWebsite,
      shares: post?.shares ?? [],
      status: post?.status === "published" ? "published" : "draft",
      createdAt: post?.createdAt ?? new Date().toISOString(),
    }
    if (values.mode === "draft") {
      upsertPost({ ...base, scheduledAt: undefined })
      toast.success(post ? "Post updated" : "Draft saved")
      onOpenChange(false)
    } else if (values.mode === "schedule") {
      const at = new Date(`${values.scheduleDate}T${values.scheduleTime || "09:00"}`).toISOString()
      upsertPost({ ...base, status: "scheduled", scheduledAt: at })
      toast.success("Post scheduled", { description: `Goes live on ${values.platforms.map((p) => platformMeta(p).name).join(", ")} · ${fmtDateTime(at)}` })
      onOpenChange(false)
    } else {
      upsertPost(base)
      onPublishNow(base)
    }
  }

  const errs = formState.errors

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[94svh] overflow-y-auto p-0 sm:max-w-5xl">
        <div className="grid lg:grid-cols-[1fr_340px]">
          <form onSubmit={handleSubmit(submit)} className="min-w-0 p-5 sm:p-6">
            <DialogHeader className="mb-5 text-left">
              <DialogTitle className="font-display text-xl">{post ? "Edit post" : "Create post"}</DialogTitle>
              <DialogDescription>Upload once, share everywhere. Uses the Facebook, Instagram, LinkedIn and YouTube APIs configured in Business Settings.</DialogDescription>
            </DialogHeader>

            <FieldGroup className="gap-5">
              <Field data-invalid={!!errs.mediaUrl}>
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel>Picture or video</FieldLabel>
                  <button type="button" onClick={() => setUrlMode((m) => !m)} className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
                    <Link2 className="size-3.5" /> {urlMode ? "Upload a file instead" : "Paste a link instead"}
                  </button>
                </div>
                {urlMode ? (
                  <Input
                    placeholder="https://… (image or .mp4 link)"
                    defaultValue={v.mediaUrl?.startsWith("data:") || v.mediaUrl?.startsWith("blob:") ? "" : v.mediaUrl}
                    onChange={(e) => {
                      const u = e.target.value.trim()
                      setValue("mediaUrl", u, { shouldValidate: true })
                      setValue("mediaType", isVideoUrl(u) ? "video" : "image", { shouldValidate: true })
                    }}
                    aria-invalid={!!errs.mediaUrl}
                  />
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileRef.current?.click()}
                    onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      onFile(e.dataTransfer.files?.[0])
                    }}
                    className={cn("group relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-xl border-2 border-dashed p-3 transition hover:border-brand/50 hover:bg-brand/5", errs.mediaUrl && "border-destructive/60")}
                  >
                    {v.mediaUrl ? (
                      <PostMedia post={{ mediaType: v.mediaType ?? "image", mediaUrl: v.mediaUrl, title: "" }} className="aspect-video w-28 shrink-0 overflow-hidden rounded-lg sm:w-36" />
                    ) : (
                      <span className="flex aspect-video w-28 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:w-36">{uploading ? <Loader2 className="size-6 animate-spin" /> : <Upload className="size-6" />}</span>
                    )}
                    <div className="min-w-0 text-sm">
                      <div className="font-medium text-navy">{v.mediaUrl ? "Replace media" : "Drop a file or click to upload"}</div>
                      <div className="text-xs text-muted-foreground">JPG, PNG or MP4 · images are optimised automatically</div>
                    </div>
                    <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                  </div>
                )}
                <FieldError errors={[errs.mediaUrl]} />
              </Field>

              <Field data-invalid={!!errs.title}>
                <FieldLabel htmlFor="post-title">Title</FieldLabel>
                <Input id="post-title" placeholder="e.g. New ADSS 200 m cable now in stock" {...register("title")} aria-invalid={!!errs.title} />
                <FieldError errors={[errs.title]} />
              </Field>

              <Field data-invalid={!!errs.caption}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="post-caption">Caption</FieldLabel>
                  <span className={cn("text-xs tabular-nums", captionLen > 2200 ? "text-destructive" : "text-muted-foreground")}>{captionLen.toLocaleString()} / 2,200</span>
                </div>
                <Textarea id="post-caption" rows={4} placeholder="Write the caption that goes with the post. #hashtags work too." {...register("caption")} aria-invalid={!!errs.caption} />
                <FieldError errors={[errs.caption]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="post-tags">Tags</FieldLabel>
                <Input id="post-tags" placeholder="Product launch, FTTH" {...register("tags")} />
                <FieldDescription>Comma separated. Used to group posts on the News page.</FieldDescription>
              </Field>

              <Field data-invalid={!!errs.platforms}>
                <FieldLabel>Share to</FieldLabel>
                <Controller
                  control={control}
                  name="platforms"
                  render={({ field }) => (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {PLATFORMS.map((p) => {
                        const checked = field.value.includes(p.id)
                        return (
                          <label key={p.id} className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 transition", checked ? "border-brand/50 bg-brand/5" : "hover:bg-muted/50")}>
                            <Checkbox checked={checked} onCheckedChange={(c) => field.onChange(c ? [...field.value, p.id] : field.value.filter((x) => x !== p.id))} />
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full text-white" style={{ background: p.color }}>
                              <PlatformIcon platform={p.id} className="size-3" />
                            </span>
                            <span className="truncate text-sm font-medium">{p.name}</span>
                          </label>
                        )
                      })}
                    </div>
                  )}
                />
                <FieldError errors={[errs.platforms as { message?: string } | undefined]} />
              </Field>

              <Controller
                control={control}
                name="showOnWebsite"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border p-3">
                    <span>
                      <span className="flex items-center gap-1.5 text-sm font-medium text-navy">
                        <Globe className="size-4 text-brand" /> Show on website News page
                      </span>
                      <span className="text-xs text-muted-foreground">Visitors see this post on the website's News page</span>
                    </span>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </label>
                )}
              />

              <Field>
                <FieldLabel>When</FieldLabel>
                <Controller
                  control={control}
                  name="mode"
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-3">
                      {[
                        { id: "now", label: "Publish now", icon: Send },
                        { id: "schedule", label: "Schedule", icon: CalendarClock },
                        { id: "draft", label: post?.status === "published" ? "Save changes" : "Save draft", icon: FileText },
                      ].map((o) => (
                        <label key={o.id} className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-sm transition", field.value === o.id ? "border-brand/50 bg-brand/5" : "hover:bg-muted/50")}>
                          <RadioGroupItem value={o.id} />
                          <o.icon className="size-4 text-muted-foreground" />
                          <span className="font-medium">{o.label}</span>
                        </label>
                      ))}
                    </RadioGroup>
                  )}
                />
              </Field>

              <AnimatePresence initial={false}>
                {v.mode === "schedule" ? (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="grid grid-cols-2 gap-3">
                      <Field data-invalid={!!errs.scheduleDate}>
                        <FieldLabel htmlFor="sd">Date</FieldLabel>
                        <Input id="sd" type="date" min={new Date().toISOString().slice(0, 10)} {...register("scheduleDate")} aria-invalid={!!errs.scheduleDate} />
                        <FieldError errors={[errs.scheduleDate]} />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="st">Time</FieldLabel>
                        <Input id="st" type="time" {...register("scheduleTime")} />
                      </Field>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </FieldGroup>

            <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" className="h-9" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="h-9 px-4">
                {v.mode === "now" ? (
                  <>
                    <Send className="size-4" /> Publish to {v.platforms?.length ?? 0} channel{v.platforms?.length === 1 ? "" : "s"}
                  </>
                ) : v.mode === "schedule" ? (
                  <>
                    <CalendarClock className="size-4" /> Schedule post
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </form>

          <aside className="hidden border-l bg-muted/40 p-6 lg:block">
            <div className="sticky top-6">
              <div className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Live preview</div>
              <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="flex items-center gap-2.5 p-3">
                  <img src="/brand/logo-mark.png" alt="" className="size-9 rounded-full border bg-white object-contain p-1" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">OptoTech Cables</div>
                    <div className="text-[11px] text-slate-500">{v.mode === "schedule" && v.scheduleDate ? `Scheduled · ${v.scheduleDate}` : "Just now"} · Public</div>
                  </div>
                </div>
                <div className="px-3 pb-2.5 text-[13px] leading-snug whitespace-pre-line text-slate-800">
                  {v.title ? <div className="mb-1 font-semibold">{v.title}</div> : <div className="mb-1 text-slate-400">Your post title</div>}
                  <span className="line-clamp-5">{v.caption || <span className="text-slate-400">Your caption will appear here…</span>}</span>
                </div>
                <PostMedia post={{ mediaType: v.mediaType ?? "image", mediaUrl: v.mediaUrl ?? "", title: "" }} className="aspect-[4/3] w-full" />
                <div className="flex justify-around border-t py-2 text-[11px] font-medium text-slate-500">
                  <span>Like</span>
                  <span>Comment</span>
                  <span>Share</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(v.platforms ?? []).map((p) => (
                  <span key={p} className="inline-flex items-center gap-1.5 rounded-full border bg-white px-2 py-1 text-xs">
                    <span style={{ color: platformMeta(p).color }}>
                      <PlatformIcon platform={p} className="size-3.5" />
                    </span>
                    {platformMeta(p).name}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Simulates per-platform API calls, then marks the post as shared. */
function PublishDialog({ post, onDone }: { post: Post | null; onDone: () => void }) {
  const sharePost = useApp((s) => s.sharePost)
  const upsertPost = useApp((s) => s.upsertPost)
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [finished, setFinished] = useState(false)
  const platforms = useMemo(() => post?.platforms ?? [], [post])

  useEffect(() => {
    if (!post) return
    setFinished(false)
    setProgress({})
    const t0 = Date.now()
    const timer = setInterval(() => {
      const next: Record<string, number> = {}
      platforms.forEach((pl, i) => {
        const start = i * 300
        const dur = 1200 + i * 200
        next[pl] = Math.max(0, Math.min(100, ((Date.now() - t0 - start) / dur) * 100))
      })
      setProgress(next)
    }, 60)
    const total = 1400 + platforms.length * 500
    const done = setTimeout(() => {
      clearInterval(timer)
      setProgress(Object.fromEntries(platforms.map((p) => [p, 100])))
      sharePost(post.id)
      const fresh = useApp.getState().posts.find((x) => x.id === post.id)
      if (fresh) upsertPost({ ...fresh, shares: fresh.shares.map((s) => (platforms.includes(s.platform) ? { ...s, reach: Math.round(200 + Math.random() * 900) } : s)) })
      setFinished(true)
      toast.success("Post published", { description: `Live on ${platforms.map((p) => platformMeta(p).name).join(", ")}` })
    }, total)
    return () => {
      clearInterval(timer)
      clearTimeout(done)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post?.id])

  return (
    <Dialog open={!!post} onOpenChange={(o) => !o && finished && onDone()}>
      <DialogContent className="sm:max-w-md" showCloseButton={finished}>
        <DialogHeader className="text-left">
          <DialogTitle className="font-display">{finished ? "Shared successfully" : "Publishing…"}</DialogTitle>
          <DialogDescription className="line-clamp-1">“{post?.title}”</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {platforms.map((pl) => {
            const p = progress[pl] ?? 0
            const done = p >= 100
            return (
              <div key={pl} className="flex items-center gap-3 rounded-lg border p-3">
                <PlatformBadge platform={pl} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{platformMeta(pl).name}</span>
                    <span className={cn("text-xs", done ? "font-medium text-emerald-600" : "text-muted-foreground")}>{done ? "Posted" : p > 0 ? "Uploading media…" : "Waiting…"}</span>
                  </div>
                  <Progress value={p} className="mt-1.5 h-1.5" />
                </div>
                {done ? <Check className="size-4 text-emerald-600" /> : <Loader2 className="size-4 animate-spin text-muted-foreground" />}
              </div>
            )
          })}
        </div>
        <p className="text-xs text-muted-foreground">Demo: in production each channel is posted through its official API using the keys saved in Business Settings.</p>
        {finished ? (
          <Button className="h-9 w-full" onClick={onDone}>
            Done
          </Button>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
