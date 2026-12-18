import { ArrowRight, ArrowUpRight, BadgeCheck, ChevronDown, Factory, Layers, MapPin, Play, ShieldCheck, Sparkles, Truck, Wrench } from "lucide-react"
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react"
import { useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { CableArt } from "@/components/common/cable-art"
import { Editable } from "@/components/common/editable"
import { MapView } from "@/components/common/map-view"
import { CategoryIcon, WhatsAppIcon } from "@/components/public/PublicLayout"
import { CountUp, FiberLines, Marquee, TiltCard } from "@/components/public/fx"
import { ProductCard } from "@/components/public/product-card"
import { Container, Reveal, SectionHeader } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { CASE_STUDIES, CLIENT_LOGOS } from "@/data/projects"
import { fmtDate, waLink } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useApp, useContent } from "@/store/app-store"

export default function Home() {
  return (
    <>
      <Hero />
      <Clients />
      <Stats />
      <Categories />
      <Anatomy />
      <Featured />
      <Why />
      <Process />
      <ProjectsMap />
      <FactoryFilm />
      <LatestNews />
      <Cta />
    </>
  )
}

function Hero() {
  const settings = useApp((s) => s.settings)
  return (
    <div className="relative">
      <VideoHero page="home" size="home">
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-12 rounded-full bg-signal px-7 text-base hover:bg-signal/90">
            <Link to="/products">
              Explore products <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="glass h-12 rounded-full border-white/25 bg-transparent px-7 text-base text-white hover:bg-white/15 hover:text-white">
            <a href={waLink(settings.whatsapp, "Hello OptoTech, I'd like to discuss a project.")} target="_blank" rel="noreferrer">
              <WhatsAppIcon className="size-4" /> Talk on WhatsApp
            </a>
          </Button>
        </div>
      </VideoHero>
      <FiberLines className="pointer-events-none absolute inset-x-0 bottom-24 h-60 w-full opacity-70" />
      <div className="absolute inset-x-0 bottom-0 z-10 hidden translate-y-1/2 md:block">
        <Container>
          <HeroStatsBar />
        </Container>
      </div>
      <motion.a href="#clients" animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute bottom-28 left-1/2 z-10 hidden -translate-x-1/2 text-white/60 md:block" aria-label="Scroll">
        <ChevronDown className="size-6" />
      </motion.a>
    </div>
  )
}

function HeroStatsBar() {
  const c = useContent("home")
  const items = [1, 2, 3, 4].map((i) => ({ v: c(`stats.s${i}v`), l: c(`stats.s${i}l`) }))
  return (
    <Editable page="home" section="stats" label="numbers">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }} className="grid grid-cols-4 divide-x overflow-hidden rounded-2xl border bg-white shadow-2xl shadow-navy/15">
        {items.map((s) => (
          <div key={s.l} className="px-6 py-6 lg:px-8">
            <CountUp value={s.v} className="font-display text-3xl font-semibold text-navy lg:text-4xl" />
            <div className="mt-1 text-sm text-muted-foreground">{s.l}</div>
          </div>
        ))}
      </motion.div>
    </Editable>
  )
}

function Clients() {
  return (
    <section id="clients" className="bg-white pt-14 pb-10 md:pt-32">
      <Container>
        <p className="text-center text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Trusted by Pakistan's network builders</p>
      </Container>
      <Marquee className="mt-6" speed={30}>
        {CLIENT_LOGOS.map((l) => (
          <span key={l} className="mx-8 font-display text-2xl font-bold tracking-tight text-slate-300 transition hover:text-navy sm:mx-14 sm:text-3xl">
            {l}
          </span>
        ))}
      </Marquee>
    </section>
  )
}

function Stats() {
  const c = useContent("home")
  const items = [1, 2, 3, 4].map((i) => ({ v: c(`stats.s${i}v`), l: c(`stats.s${i}l`) }))
  return (
    <section className="bg-white pb-6 md:hidden">
      <Container>
        <div className="grid grid-cols-2 gap-3">
          {items.map((s) => (
            <div key={s.l} className="rounded-2xl border bg-muted/40 p-4">
              <CountUp value={s.v} className="font-display text-2xl font-semibold text-navy" />
              <div className="mt-0.5 text-xs text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Categories() {
  const c = useContent("home")
  const categories = useApp((s) => s.categories)
  const products = useApp((s) => s.products)
  const [active, setActive] = useState(0)
  return (
    <Editable page="home" section="categories" label="categories">
      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionHeader eyebrow={c("categories.eyebrow")} title={c("categories.title")} subtitle={c("categories.subtitle")}>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/products">
                Full catalogue <ArrowRight className="size-4" />
              </Link>
            </Button>
          </SectionHeader>

          {/* Desktop: expanding accordion tiles */}
          <div className="mt-12 hidden h-[520px] gap-3 lg:flex">
            {categories.map((cat, i) => {
              const count = products.filter((p) => p.categoryId === cat.id).length
              const open = active === i
              return (
                <motion.div key={cat.id} layout onMouseEnter={() => setActive(i)} className={cn("relative cursor-pointer overflow-hidden rounded-3xl", open ? "flex-[4]" : "flex-1")} transition={{ type: "spring", stiffness: 200, damping: 30 }}>
                  <Link to={`/products?category=${cat.id}`} className="absolute inset-0">
                    <img src={cat.image} alt={cat.name} className={cn("absolute inset-0 h-full w-full object-cover transition duration-700", open ? "scale-100" : "scale-110 grayscale-[40%]")} />
                    <div className={cn("absolute inset-0 transition", open ? "bg-gradient-to-t from-navy via-navy/30 to-transparent" : "bg-navy/65")} />
                    <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                      <span className="mb-4 flex size-11 items-center justify-center rounded-xl text-white shadow-lg" style={{ background: cat.accent }}>
                        <CategoryIcon name={cat.icon} className="size-5" />
                      </span>
                      <AnimatePresence mode="wait">
                        {open ? (
                          <motion.div key="open" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }}>
                            <div className="text-xs font-semibold tracking-wider text-white/60 uppercase">{count} products</div>
                            <div className="mt-1 font-display text-3xl font-semibold">{cat.name}</div>
                            <p className="mt-2 max-w-md text-sm text-white/75">{cat.description}</p>
                            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy">
                              Explore <ArrowUpRight className="size-4" />
                            </span>
                          </motion.div>
                        ) : (
                          <motion.div key="closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="origin-bottom-left font-display text-lg font-semibold whitespace-nowrap [writing-mode:vertical-rl] rotate-180">
                            {cat.name}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>

          {/* Mobile / tablet: swipeable cards */}
          <div className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:hidden">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.id}`} className="relative h-80 w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl sm:w-[46%]">
                <img src={cat.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="mb-3 flex size-10 items-center justify-center rounded-xl" style={{ background: cat.accent }}>
                    <CategoryIcon name={cat.icon} className="size-5" />
                  </span>
                  <div className="font-display text-xl font-semibold">{cat.name}</div>
                  <div className="text-sm text-white/70">{cat.short}</div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </Editable>
  )
}

function Anatomy() {
  const c = useContent("home")
  const products = useApp((s) => s.products)
  const picks = useMemo(() => ["ADSS-24F-100", "GYTA53-96F", "GJYXCH-1F", "OPGW-24F", "GYTA-24F"].map((code) => products.find((p) => p.code === code)).filter(Boolean) as typeof products, [products])
  const [sel, setSel] = useState(0)
  const [layer, setLayer] = useState<number | null>(null)
  const product = picks[sel] ?? products[0]
  return (
    <Editable page="home" section="anatomy" label="cable anatomy">
      <section className="bg-navy-radial relative overflow-hidden py-20 text-white sm:py-28">
        <div className="bg-grid absolute inset-0 opacity-40" />
        <Container className="relative">
          <SectionHeader dark eyebrow={c("anatomy.eyebrow")} title={c("anatomy.title")} subtitle={c("anatomy.subtitle")} />
          <div className="no-scrollbar mt-10 flex gap-2 overflow-x-auto pb-1">
            {picks.map((p, i) => (
              <button
                key={p.id}
                onClick={() => {
                  setSel(i)
                  setLayer(null)
                }}
                className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition", sel === i ? "border-white bg-white text-navy" : "border-white/20 text-white/75 hover:border-white/50 hover:text-white")}
              >
                {p.name.replace(/ —.*/, "")}
              </button>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="relative rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-white">
                  <CableArt layers={product.layers} interactive showLabels active={layer} onActiveChange={setLayer} />
                </motion.div>
              </AnimatePresence>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
                <div>
                  <div className="font-display text-lg font-semibold">{product.name}</div>
                  <div className="text-white/55">{product.code}</div>
                </div>
                <Button asChild size="sm" className="rounded-full bg-white text-navy hover:bg-white/90">
                  <Link to={`/products/${product.slug}`}>
                    View specs <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <ol className="space-y-2">
              {product.layers.map((l, i) => (
                <li key={l.name + i}>
                  <button onMouseEnter={() => setLayer(i)} onMouseLeave={() => setLayer(null)} onClick={() => setLayer(layer === i ? null : i)} className={cn("flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition", layer === i ? "border-signal/60 bg-white/10" : "border-white/10 hover:border-white/25")}>
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold" style={{ background: l.color, color: isLight(l.color) ? "#0f1c3d" : "#fff" }}>
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-semibold">{l.name}</span>
                      <AnimatePresence initial={false}>
                        {layer === i ? (
                          <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="block overflow-hidden text-sm text-white/70">
                            {l.description}
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>
    </Editable>
  )
}

const isLight = (hex: string) => {
  const h = hex.replace("#", "")
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 > 160
}

function Featured() {
  const all = useApp((s) => s.products)
  const products = useMemo(() => all.filter((p) => p.featured && p.status === "active"), [all])
  return (
    <section className="bg-muted/40 py-20 sm:py-28">
      <Container>
        <Carousel opts={{ align: "start" }}>
          <SectionHeader eyebrow="Most requested" title="Popular with ISPs & operators" subtitle="The cables and components our customers order most — add any of them to your quote in one tap.">
            <div className="hidden gap-2 md:flex">
              <CarouselPrevious className="static translate-y-0" />
              <CarouselNext className="static translate-y-0" />
            </div>
          </SectionHeader>
          <CarouselContent className="mt-10 -ml-4">
            {products.map((p, i) => (
              <CarouselItem key={p.id} className="basis-[85%] pl-4 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <ProductCard product={p} index={i} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </Container>
    </section>
  )
}

function Why() {
  const c = useContent("home")
  const icons = [Factory, ShieldCheck, Layers, Wrench]
  return (
    <Editable page="home" section="why" label="why OptoTech">
      <section className="overflow-hidden bg-white py-20 sm:py-28">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <TiltCard className="relative">
              <div className="overflow-hidden rounded-[2rem]">
                <img src={c("why.image")} alt="" className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]" />
              </div>
              <div className="glass absolute -bottom-6 left-4 right-4 rounded-2xl bg-navy/80 p-5 text-white sm:right-auto sm:left-8 sm:w-72">
                <div className="flex items-center gap-3">
                  <BadgeCheck className="size-9 text-sky-300" />
                  <div>
                    <div className="font-display text-lg font-semibold">ISO 9001:2015</div>
                    <div className="text-xs text-white/65">Certified quality management</div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-5 -right-3 hidden rotate-3 rounded-2xl bg-signal px-4 py-3 text-white shadow-xl sm:block">
                <div className="font-display text-2xl font-bold">100%</div>
                <div className="text-xs">drums OTDR tested</div>
              </div>
            </TiltCard>
          </Reveal>
          <div>
            <SectionHeader eyebrow={c("why.eyebrow")} title={c("why.title")} />
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => {
                const I = icons[i - 1]
                return (
                  <Reveal key={i} delay={i * 0.06}>
                    <div className="group h-full rounded-2xl border p-5 transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-lg">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand transition group-hover:bg-brand group-hover:text-white">
                        <I className="size-5" />
                      </span>
                      <div className="mt-4 font-display text-lg font-semibold text-navy">{c(`why.f${i}t`)}</div>
                      <p className="mt-1 text-sm text-muted-foreground">{c(`why.f${i}d`)}</p>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </Container>
      </section>
    </Editable>
  )
}

const STEPS = [
  { t: "Fibre colouring", d: "Primary-coated fibres are coloured to TIA-598 and UV-cured at high speed." },
  { t: "Secondary coating", d: "Fibres are placed in gel-filled PBT loose tubes with controlled excess length." },
  { t: "SZ stranding", d: "Tubes are stranded around the central member with water-blocking yarns." },
  { t: "Sheathing & armour", d: "APL, steel tape or aramid layers are applied, then the HDPE jacket is extruded and printed." },
  { t: "Testing & drumming", d: "Every drum is OTDR-tested, sealed, labelled and its report filed against the drum number." },
]

function Process() {
  const c = useContent("home")
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-62%"])
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])
  const images = [1, 2, 3, 4, 5].map((i) => c(`process.img${i}`))
  return (
    <Editable page="home" section="process" label="process">
      {/* Desktop: pinned horizontal scroll */}
      <section ref={ref} className="relative hidden h-[300vh] bg-navy text-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <Container>
            <SectionHeader dark eyebrow={c("process.eyebrow")} title={c("process.title")} />
            <div className="mt-6 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div style={{ width: bar }} className="h-full bg-gradient-to-r from-sky-400 to-signal" />
            </div>
          </Container>
          <motion.div style={{ x }} className="mt-10 flex gap-6 pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            {STEPS.map((s, i) => (
              <div key={s.t} className="group relative h-[52vh] w-[38vw] shrink-0 overflow-hidden rounded-3xl">
                <img src={images[i]} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-8">
                  <div className="font-display text-6xl font-bold text-white/15">0{i + 1}</div>
                  <div className="font-display text-2xl font-semibold">{s.t}</div>
                  <p className="mt-2 max-w-md text-white/70">{s.d}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>
      {/* Mobile: vertical timeline */}
      <section className="bg-navy py-20 text-white lg:hidden">
        <Container>
          <SectionHeader dark eyebrow={c("process.eyebrow")} title={c("process.title")} />
          <ol className="relative mt-10 space-y-6 border-l border-white/15 pl-6">
            {STEPS.map((s, i) => (
              <Reveal key={s.t}>
                <li className="relative">
                  <span className="absolute top-1 -left-[33px] flex size-5 items-center justify-center rounded-full bg-signal text-[10px] font-bold">{i + 1}</span>
                  <img src={images[i]} alt="" className="mb-3 aspect-[16/9] w-full rounded-2xl object-cover" />
                  <div className="font-display text-xl font-semibold">{s.t}</div>
                  <p className="mt-1 text-sm text-white/70">{s.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>
    </Editable>
  )
}

function ProjectsMap() {
  const [sel, setSel] = useState(CASE_STUDIES[1].id)
  const cs = CASE_STUDIES.find((c) => c.id === sel)!
  return (
    <section className="bg-white py-20 sm:py-28">
      <Container>
        <SectionHeader eyebrow="Projects across Pakistan" title="Fibre in the ground, from Karachi to Abbottabad" subtitle="Tap a pin to see what we delivered.">
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/projects">
              All case studies <ArrowRight className="size-4" />
            </Link>
          </Button>
        </SectionHeader>
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <MapView className="h-[340px] rounded-3xl sm:h-[460px]" center={[31.2, 71.5]} zoom={5} scrollWheelZoom={false} showNote={false} markers={CASE_STUDIES.map((c) => ({ id: c.id, pos: [c.lat, c.lng], kind: "project", label: c.location, onClick: () => setSel(c.id) }))} fit={CASE_STUDIES.map((c) => [c.lat, c.lng] as [number, number])} fitKey="projects" />
          <AnimatePresence mode="wait">
            <motion.div key={cs.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="overflow-hidden rounded-3xl border bg-card">
              <img src={cs.image} alt="" className="aspect-[16/9] w-full object-cover" />
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-brand uppercase">
                  <MapPin className="size-3.5" /> {cs.location} · {cs.market}
                </div>
                <div className="mt-2 font-display text-2xl font-semibold text-navy">{cs.title}</div>
                <p className="mt-2 text-sm text-muted-foreground">{cs.summary}</p>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {cs.results.map((r) => (
                    <div key={r.label} className="rounded-xl bg-muted p-3">
                      <div className="font-display text-lg font-semibold text-navy">{r.value}</div>
                      <div className="text-[11px] text-muted-foreground">{r.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Container>
    </section>
  )
}

function FactoryFilm() {
  const c = useContent("home")
  const [playing, setPlaying] = useState(false)
  return (
    <Editable page="home" section="video" label="factory film">
      <section className="bg-white pb-20 sm:pb-28">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-navy">
              {playing ? (
                <video src={c("video.video")} poster={c("video.poster")} className="aspect-video w-full object-cover" autoPlay controls playsInline />
              ) : (
                <button onClick={() => setPlaying(true)} className="group relative block aspect-[4/5] w-full sm:aspect-video">
                  <img src={c("video.poster")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                    <span className="relative flex size-20 items-center justify-center rounded-full bg-white text-navy shadow-2xl transition group-hover:scale-110 sm:size-24">
                      <span className="animate-pulse-ring absolute inset-0 rounded-full bg-white/60" />
                      <Play className="relative size-8 fill-current" />
                    </span>
                    <div className="mt-6 font-display text-3xl font-semibold sm:text-5xl">{c("video.title")}</div>
                    <p className="mt-3 max-w-lg text-white/70">{c("video.subtitle")}</p>
                  </div>
                </button>
              )}
            </div>
          </Reveal>
        </Container>
      </section>
    </Editable>
  )
}

function LatestNews() {
  const allPosts = useApp((s) => s.posts)
  const posts = useMemo(() => allPosts.filter((p) => p.showOnWebsite && p.status === "published").slice(0, 3), [allPosts])
  if (!posts.length) return null
  return (
    <section className="bg-muted/40 py-20 sm:py-28">
      <Container>
        <SectionHeader eyebrow="Newsroom" title="Latest from OptoTech">
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/news">
              All news <ArrowRight className="size-4" />
            </Link>
          </Button>
        </SectionHeader>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <Link to="/news" className="group block h-full overflow-hidden rounded-3xl border bg-card transition hover:-translate-y-1 hover:shadow-xl">
                <div className="relative aspect-[16/10] overflow-hidden">
                  {p.mediaType === "video" ? <video src={p.mediaUrl} muted loop playsInline autoPlay className="h-full w-full object-cover" /> : <img src={p.mediaUrl} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
                  <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-navy">{p.tags[0]}</span>
                </div>
                <div className="p-5">
                  <div className="text-xs text-muted-foreground">{fmtDate(p.createdAt)}</div>
                  <div className="mt-1 font-display text-lg font-semibold text-navy group-hover:text-brand">{p.title}</div>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.caption}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

export function Cta() {
  const c = useContent("home")
  const settings = useApp((s) => s.settings)
  return (
    <Editable page="home" section="cta" label="call to action">
      <section className="relative isolate overflow-hidden bg-navy py-24 text-white sm:py-32">
        <img src={c("cta.image")} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/85 to-navy/40" />
        <FiberLines className="absolute inset-x-0 top-0 -z-10 h-full w-full opacity-60" />
        <Container>
          <div className="max-w-2xl">
            <Reveal>
              <Sparkles className="mb-5 size-8 text-sky-300" />
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="font-display text-4xl font-semibold text-balance sm:text-5xl">{c("cta.title")}</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-4 text-lg text-white/70">{c("cta.subtitle")}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 rounded-full bg-signal px-7 text-base hover:bg-signal/90">
                  <Link to="/quote">
                    Build your quote <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" className="h-12 rounded-full bg-whatsapp px-7 text-base text-white hover:bg-whatsapp/90">
                  <a href={waLink(settings.whatsapp)} target="_blank" rel="noreferrer">
                    <WhatsAppIcon className="size-5" /> WhatsApp us
                  </a>
                </Button>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/65">
                <span className="flex items-center gap-2">
                  <Truck className="size-4 text-sky-300" /> Nationwide delivery
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-sky-300" /> Genuine, traceable drums
                </span>
                <span className="flex items-center gap-2">
                  <BadgeCheck className="size-4 text-sky-300" /> Same-day reply
                </span>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </Editable>
  )
}
