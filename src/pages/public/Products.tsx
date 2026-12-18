import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { CategoryIcon } from "@/components/public/PublicLayout"
import { AddToQuoteDialog } from "@/components/public/add-to-quote"
import { ProductCard, ProductVisual } from "@/components/public/product-card"
import { Container } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

const APP_KEYWORDS: Record<string, string[]> = {
  FTTH: ["ftth", "gpon", "subscriber", "home", "drop"],
  Backbone: ["backbone", "long-haul", "metro"],
  Aerial: ["aerial", "pole", "span"],
  Duct: ["duct", "conduit"],
  "Direct-buried": ["buried"],
  Power: ["power", "transmission", "grid", "utilit", "hv"],
  "Data centre": ["data cent"],
  Indoor: ["building", "indoor", "mdu", "office", "riser"],
}
const APPLICATIONS = Object.keys(APP_KEYWORDS)

export default function Products() {
  const products = useApp((s) => s.products)
  const categories = useApp((s) => s.categories)
  const [params, setParams] = useSearchParams()
  const category = params.get("category") ?? "all"
  const [q, setQ] = useState("")
  const [apps, setApps] = useState<string[]>([])
  const [sort, setSort] = useState("featured")
  const [view, setView] = useState<"grid" | "list">("grid")

  const setCategory = (c: string) => {
    const p = new URLSearchParams(params)
    if (c === "all") p.delete("category")
    else p.set("category", c)
    setParams(p, { replace: true })
  }

  const list = useMemo(() => {
    let l = products.filter((p) => p.status === "active")
    if (category !== "all") l = l.filter((p) => p.categoryId === category)
    if (q.trim()) {
      const s = q.toLowerCase()
      l = l.filter((p) => `${p.name} ${p.code} ${p.tagline} ${p.applications.join(" ")}`.toLowerCase().includes(s))
    }
    if (apps.length)
      l = l.filter((p) => {
        const hay = `${p.applications.join(" ")} ${p.name} ${p.tagline}`.toLowerCase()
        return apps.some((a) => APP_KEYWORDS[a].some((k) => hay.includes(k)))
      })
    if (sort === "name") l = [...l].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === "new") l = [...l].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew))
    if (sort === "featured") l = [...l].sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    return l
  }, [products, category, q, apps, sort])

  const activeCat = categories.find((c) => c.id === category)

  const filters = (
    <div className="space-y-8">
      <div>
        <div className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Category</div>
        <div className="space-y-1">
          {[{ id: "all", name: "All products", icon: "LayoutGrid", accent: "#0f1c3d" }, ...categories].map((c) => {
            const count = c.id === "all" ? products.filter((p) => p.status === "active").length : products.filter((p) => p.categoryId === c.id && p.status === "active").length
            return (
              <button key={c.id} onClick={() => setCategory(c.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition", category === c.id ? "bg-navy font-semibold text-white" : "text-slate-600 hover:bg-muted")}>
                <span className="flex size-7 items-center justify-center rounded-lg text-white" style={{ background: c.accent }}>
                  <CategoryIcon name={c.icon} className="size-3.5" />
                </span>
                <span className="flex-1">{c.name}</span>
                <span className={cn("text-xs", category === c.id ? "text-white/60" : "text-muted-foreground")}>{count}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <div className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Application</div>
        <div className="space-y-2.5">
          {APPLICATIONS.map((a) => (
            <label key={a} className="flex cursor-pointer items-center gap-3 text-sm">
              <Checkbox checked={apps.includes(a)} onCheckedChange={(v) => setApps((s) => (v ? [...s, a] : s.filter((x) => x !== a)))} />
              {a}
            </label>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <>
      <VideoHero page="products" />
      <section className="bg-white py-10 sm:py-14">
        <Container>
          {/* Category chips */}
          <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0 lg:hidden">
            {[{ id: "all", name: "All" }, ...categories].map((c) => (
              <button key={c.id} onClick={() => setCategory(c.id)} className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition", category === c.id ? "border-navy bg-navy text-white" : "text-slate-600")}>
                {c.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="sticky top-28">{filters}</div>
            </aside>
            <div>
              {activeCat ? (
                <motion.div key={activeCat.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative mb-8 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
                  <img src={activeCat.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
                  <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
                  <div className="relative max-w-xl">
                    <div className="text-xs font-semibold tracking-wider text-sky-300 uppercase">{activeCat.short}</div>
                    <h2 className="mt-1 font-display text-3xl font-semibold">{activeCat.name}</h2>
                    <p className="mt-2 text-white/70">{activeCat.description}</p>
                  </div>
                </motion.div>
              ) : null}

              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, code or use (e.g. ADSS, 24F, drop)…" className="h-11 rounded-full pl-10" />
                  {q ? (
                    <button onClick={() => setQ("")} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground" aria-label="Clear">
                      <X className="size-4" />
                    </button>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline" className="h-11 rounded-full lg:hidden">
                        <SlidersHorizontal className="size-4" /> Filters {apps.length ? <Badge className="bg-brand">{apps.length}</Badge> : null}
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="overflow-y-auto">
                      <SheetHeader>
                        <SheetTitle>Filters</SheetTitle>
                      </SheetHeader>
                      <div className="px-4 pb-8">{filters}</div>
                    </SheetContent>
                  </Sheet>
                  <Select value={sort} onValueChange={setSort}>
                    <SelectTrigger className="h-11 w-40 rounded-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="featured">Most popular</SelectItem>
                      <SelectItem value="new">Newest first</SelectItem>
                      <SelectItem value="name">Name A–Z</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="hidden rounded-full border p-1 sm:flex">
                    <button onClick={() => setView("grid")} className={cn("rounded-full p-2", view === "grid" && "bg-muted")} aria-label="Grid view">
                      <LayoutGrid className="size-4" />
                    </button>
                    <button onClick={() => setView("list")} className={cn("rounded-full p-2", view === "list" && "bg-muted")} aria-label="List view">
                      <List className="size-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>
                  Showing <b className="text-navy">{list.length}</b> products
                </span>
                {apps.map((a) => (
                  <button key={a} onClick={() => setApps((s) => s.filter((x) => x !== a))} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-navy">
                    {a} <X className="size-3" />
                  </button>
                ))}
              </div>

              {list.length === 0 ? (
                <div className="rounded-3xl border border-dashed p-12 text-center">
                  <div className="font-display text-xl font-semibold text-navy">No products match</div>
                  <p className="mt-1 text-sm text-muted-foreground">Try a different search, or ask our engineers — we manufacture custom builds too.</p>
                  <Button
                    className="mt-5 bg-brand"
                    onClick={() => {
                      setQ("")
                      setApps([])
                      setCategory("all")
                    }}
                  >
                    Reset filters
                  </Button>
                </div>
              ) : view === "grid" ? (
                <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {list.map((p, i) => (
                      <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
                        <ProductCard product={p} index={i} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <div className="divide-y rounded-2xl border">
                  {list.map((p) => (
                    <div key={p.id} className="flex items-center gap-4 p-4">
                      <Link to={`/products/${p.slug}`} className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border">
                        <ProductVisual product={p} />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link to={`/products/${p.slug}`} className="font-semibold text-navy hover:text-brand">
                          {p.name}
                        </Link>
                        <div className="text-xs text-muted-foreground">
                          {p.code} · {p.highlights.map((h) => `${h.label}: ${h.value}`).slice(0, 2).join(" · ")}
                        </div>
                      </div>
                      <AddToQuoteDialog product={p}>
                        <Button size="sm" className="rounded-full bg-brand">
                          Add
                        </Button>
                      </AddToQuoteDialog>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
