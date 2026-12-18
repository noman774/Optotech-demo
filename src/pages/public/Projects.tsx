import { ArrowUpRight, Calendar, MapPin, Ruler } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { Container, SectionHeader } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { CASE_STUDIES, MARKETS, type CaseStudy } from "@/data/projects"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"
import { Cta } from "./Home"

export default function Projects() {
  const [market, setMarket] = useState<string>("All")
  const [open, setOpen] = useState<CaseStudy | null>(null)
  const products = useApp((s) => s.products)
  const list = market === "All" ? CASE_STUDIES : CASE_STUDIES.filter((c) => c.market === market)

  return (
    <>
      <VideoHero page="projects" />
      <section className="bg-white py-16 sm:py-24">
        <Container>
          <SectionHeader eyebrow="Case studies" title="Proof in kilometres" subtitle="A selection of networks built with OptoTech cable and components." />
          <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1">
            {["All", ...MARKETS].map((m) => (
              <button key={m} onClick={() => setMarket(m)} className={cn("relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition", market === m ? "text-white" : "text-slate-600 hover:text-navy")}>
                {market === m ? <motion.span layoutId="mkt" className="absolute inset-0 rounded-full bg-navy" /> : null}
                <span className="relative">{m}</span>
              </button>
            ))}
          </div>
          <motion.div layout className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((cs, i) => (
                <motion.button
                  layout
                  key={cs.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => setOpen(cs)}
                  className={cn("group relative overflow-hidden rounded-3xl text-left", i === 0 && market === "All" ? "md:col-span-2 md:row-span-2" : "")}
                >
                  <img src={cs.image} alt="" className={cn("w-full object-cover transition duration-700 group-hover:scale-105", i === 0 && market === "All" ? "aspect-[4/3] md:h-full md:aspect-auto" : "aspect-[4/3]")} />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-300 uppercase">
                      {cs.market} · {cs.year}
                    </div>
                    <div className={cn("mt-2 font-display font-semibold", i === 0 && market === "All" ? "text-2xl sm:text-3xl" : "text-xl")}>{cs.title}</div>
                    <div className="mt-3 flex items-center gap-4 text-sm text-white/70">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-4" /> {cs.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Ruler className="size-4" /> {cs.km}
                      </span>
                    </div>
                  </div>
                  <span className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white text-navy opacity-0 transition group-hover:opacity-100">
                    <ArrowUpRight className="size-5" />
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </Container>
      </section>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto p-0 sm:max-w-3xl">
          {open ? (
            <>
              <img src={open.image} alt="" className="aspect-[16/7] w-full object-cover" />
              <div className="p-6 sm:p-8">
                <div className="text-xs font-semibold tracking-wider text-brand uppercase">
                  {open.market} · {open.client}
                </div>
                <DialogTitle className="mt-2 font-display text-2xl text-navy sm:text-3xl">{open.title}</DialogTitle>
                <DialogDescription className="mt-2 text-base">{open.summary}</DialogDescription>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5"><MapPin className="size-4" /> {open.location}</span>
                  <span className="flex items-center gap-1.5"><Calendar className="size-4" /> {open.year}</span>
                  <span className="flex items-center gap-1.5"><Ruler className="size-4" /> {open.km}</span>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {open.results.map((r) => (
                    <div key={r.label} className="rounded-2xl bg-muted p-4">
                      <div className="font-display text-xl font-semibold text-navy">{r.value}</div>
                      <div className="text-xs text-muted-foreground">{r.label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <div className="font-semibold text-navy">Scope</div>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                      {open.scope.map((s) => (
                        <li key={s}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-navy">Products supplied</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {open.products.map((code) => {
                        const p = products.find((x) => x.code === code)
                        return p ? (
                          <Link key={code} to={`/products/${p.slug}`} className="rounded-full border px-3 py-1 text-xs font-medium text-navy hover:border-brand hover:text-brand">
                            {p.name}
                          </Link>
                        ) : null
                      })}
                    </div>
                  </div>
                </div>
                <Button asChild className="mt-8 w-full rounded-full bg-brand sm:w-auto">
                  <Link to="/quote">Plan a similar project</Link>
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
      <Cta />
    </>
  )
}
