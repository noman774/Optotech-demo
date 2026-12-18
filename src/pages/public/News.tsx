import { Play } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useMemo, useState } from "react"
import { PLATFORM_META } from "@/components/common/brand-icons"
import { Container } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { fmtDate } from "@/lib/format"
import type { Post } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

export default function News() {
  const posts = useApp((s) => s.posts)
  const visible = useMemo(() => posts.filter((p) => p.showOnWebsite && p.status === "published"), [posts])
  const tags = useMemo(() => ["All", ...Array.from(new Set(visible.flatMap((p) => p.tags)))], [visible])
  const [tag, setTag] = useState("All")
  const [open, setOpen] = useState<Post | null>(null)
  const list = tag === "All" ? visible : visible.filter((p) => p.tags.includes(tag))
  const [first, ...rest] = list

  return (
    <>
      <VideoHero page="news" />
      <section className="bg-white py-16 sm:py-24">
        <Container>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {tags.map((t) => (
              <button key={t} onClick={() => setTag(t)} className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition", tag === t ? "border-navy bg-navy text-white" : "text-slate-600")}>
                {t}
              </button>
            ))}
          </div>
          {!first ? (
            <div className="mt-10 rounded-3xl border border-dashed p-12 text-center text-muted-foreground">No posts yet.</div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div key={tag} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <button onClick={() => setOpen(first)} className="group mt-10 grid w-full overflow-hidden rounded-[2rem] border text-left lg:grid-cols-2">
                  <Media post={first} className="aspect-video lg:aspect-auto lg:h-full" />
                  <div className="flex flex-col justify-center p-6 sm:p-10">
                    <div className="text-xs font-semibold tracking-wider text-brand uppercase">
                      {first.tags[0]} · {fmtDate(first.createdAt)}
                    </div>
                    <div className="mt-3 font-display text-2xl font-semibold text-navy group-hover:text-brand sm:text-4xl">{first.title}</div>
                    <p className="mt-4 line-clamp-4 text-slate-600">{first.caption}</p>
                    <Shared post={first} />
                  </div>
                </button>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p, i) => (
                    <motion.button key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} onClick={() => setOpen(p)} className="group overflow-hidden rounded-3xl border text-left transition hover:-translate-y-1 hover:shadow-xl">
                      <Media post={p} className="aspect-[16/10]" />
                      <div className="p-5">
                        <div className="text-xs text-muted-foreground">{fmtDate(p.createdAt)}</div>
                        <div className="mt-1 font-display text-lg font-semibold text-navy group-hover:text-brand">{p.title}</div>
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.caption}</p>
                        <Shared post={p} />
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
          <p className="mt-10 text-center text-xs text-muted-foreground">Posts are created once in the dashboard and published here and on Facebook, Instagram, LinkedIn and YouTube.</p>
        </Container>
      </section>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto p-0 sm:max-w-2xl">
          {open ? (
            <>
              {open.mediaType === "video" ? <video src={open.mediaUrl} controls autoPlay playsInline className="aspect-video w-full bg-black" /> : <img src={open.mediaUrl} alt="" className="aspect-video w-full object-cover" />}
              <div className="p-6">
                <div className="text-xs text-muted-foreground">{fmtDate(open.createdAt)}</div>
                <DialogTitle className="mt-1 font-display text-2xl text-navy">{open.title}</DialogTitle>
                <DialogDescription className="mt-3 text-base whitespace-pre-line text-slate-600">{open.caption}</DialogDescription>
                <Shared post={open} />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}

function Media({ post, className }: { post: Post; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-navy", className)}>
      {post.mediaType === "video" ? (
        <>
          <video src={post.mediaUrl} muted loop playsInline autoPlay className="h-full w-full object-cover" />
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
            <Play className="size-3 fill-current" /> Video
          </span>
        </>
      ) : (
        <img src={post.mediaUrl} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
      )}
    </div>
  )
}

function Shared({ post }: { post: Post }) {
  const shared = post.shares.filter((s) => s.status === "shared")
  if (!shared.length) return null
  return (
    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
      Also on
      {shared.map((s) => {
        const M = PLATFORM_META[s.platform]
        return (
          <span key={s.platform} title={M.label} style={{ color: M.color }}>
            <M.Icon className="size-4" />
          </span>
        )
      })}
    </div>
  )
}
