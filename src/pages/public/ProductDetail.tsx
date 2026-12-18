import { ArrowLeft, Check, ChevronRight, Download, FileText, Layers, Play, ShieldCheck, Truck } from "lucide-react"
import { motion } from "motion/react"
import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { toast } from "sonner"
import { CableArt } from "@/components/common/cable-art"
import { WhatsAppIcon } from "@/components/public/PublicLayout"
import { AddToQuoteDialog } from "@/components/public/add-to-quote"
import { ProductCard, ProductVisual } from "@/components/public/product-card"
import { Container, Reveal } from "@/components/public/section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { VIDEO } from "@/data/media"
import { waLink } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

export default function ProductDetail() {
  const { slug } = useParams()
  const products = useApp((s) => s.products)
  const categories = useApp((s) => s.categories)
  const settings = useApp((s) => s.settings)
  const inCart = useApp((s) => s.cart.find((c) => c.productId === products.find((p) => p.slug === slug)?.id))
  const product = products.find((p) => p.slug === slug)
  const [layer, setLayer] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const related = useMemo(() => (product ? products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id && p.status === "active").slice(0, 4) : []), [products, product])

  if (!product) {
    return (
      <Container className="py-40 text-center">
        <h1 className="font-display text-3xl font-semibold text-navy">Product not found</h1>
        <Button asChild className="mt-6 bg-brand">
          <Link to="/products">Back to catalogue</Link>
        </Button>
      </Container>
    )
  }
  const category = categories.find((c) => c.id === product.categoryId)!
  const hasLayers = product.layers.length > 0 && product.visual === "cable" && !product.image
  const video = product.video || (product.categoryId === "patch" || product.categoryId === "indoor" ? VIDEO.datacenter : product.categoryId === "aerial" ? VIDEO.towerEngineers : VIDEO.factory)

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white pt-24 pb-12 lg:pt-32">
        <div className="bg-grid-dark absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <Container className="relative">
          <nav className="mb-6 flex items-center gap-1.5 overflow-x-auto text-sm whitespace-nowrap text-muted-foreground">
            <Link to="/" className="hover:text-navy">Home</Link>
            <ChevronRight className="size-3.5" />
            <Link to="/products" className="hover:text-navy">Products</Link>
            <ChevronRight className="size-3.5" />
            <Link to={`/products?category=${category.id}`} className="hover:text-navy">{category.name}</Link>
            <ChevronRight className="size-3.5" />
            <span className="truncate text-navy">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
            {/* Visual */}
            <div>
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-[2rem] border bg-white shadow-xl shadow-navy/5">
                {hasLayers ? (
                  <div className="p-5 text-navy sm:p-10">
                    <div className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      <span className="flex items-center gap-1.5">
                        <Layers className="size-3.5" /> Interactive construction
                      </span>
                      <span className="hidden sm:inline">Hover or tap a layer</span>
                    </div>
                    <CableArt layers={product.layers} interactive showLabels active={layer} onActiveChange={setLayer} />
                    <div className="mt-4 min-h-14 rounded-2xl bg-muted p-4 text-sm">
                      {layer !== null ? (
                        <motion.div key={layer} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                          <b className="text-navy">
                            {layer + 1}. {product.layers[layer].name}
                          </b>{" "}
                          — <span className="text-muted-foreground">{product.layers[layer].description}</span>
                        </motion.div>
                      ) : (
                        <span className="text-muted-foreground">Select a numbered layer to see what it does.</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[4/3]">
                    <ProductVisual product={product} />
                  </div>
                )}
                <div className="absolute top-4 right-4 flex gap-1.5">
                  {product.isNew ? <Badge className="bg-signal text-white">New</Badge> : null}
                  {product.featured ? <Badge variant="secondary">Popular</Badge> : null}
                </div>
              </motion.div>
              {hasLayers ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {product.layers.map((l, i) => (
                    <button key={i} onMouseEnter={() => setLayer(i)} onMouseLeave={() => setLayer(null)} onClick={() => setLayer(i)} className={cn("flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-xs transition", layer === i && "border-signal text-navy")}>
                      <span className="size-3 rounded-full border" style={{ background: l.color }} />
                      {l.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Info */}
            <div>
              <Link to={`/products?category=${category.id}`} className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase" style={{ background: category.accent }}>
                {category.name}
              </Link>
              <h1 className="mt-4 font-display text-3xl leading-tight font-semibold text-navy sm:text-4xl lg:text-[2.75rem]">{product.name}</h1>
              <div className="mt-2 text-sm text-muted-foreground">
                Model <b className="text-navy">{product.code}</b> · Price on request
              </div>
              <p className="mt-5 text-lg text-slate-600">{product.description}</p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {product.highlights.map((h, i) => (
                  <Reveal key={h.label} delay={i * 0.05}>
                    <div className="rounded-2xl border bg-white p-4">
                      <div className="text-xs text-muted-foreground">{h.label}</div>
                      <div className="mt-1 font-display text-lg font-semibold text-navy">{h.value}</div>
                    </div>
                  </Reveal>
                ))}
              </div>

              {product.fiberCounts?.length ? (
                <div className="mt-6">
                  <div className="mb-2 text-sm font-medium text-navy">Available fibre counts</div>
                  <div className="flex flex-wrap gap-2">
                    {product.fiberCounts.map((f) => (
                      <span key={f} className="rounded-lg border bg-white px-3 py-1.5 text-sm font-medium">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-8 hidden gap-3 sm:flex">
                <AddToQuoteDialog product={product}>
                  <Button size="lg" className="h-12 flex-1 rounded-full bg-brand text-base hover:bg-brand-deep">
                    {inCart ? <Check className="size-5" /> : null}
                    {inCart ? `In your quote · ${inCart.qty} ${inCart.unit}` : "Add to quote"}
                  </Button>
                </AddToQuoteDialog>
                <Button asChild size="lg" className="h-12 rounded-full bg-whatsapp px-6 text-base text-white hover:bg-whatsapp/90">
                  <a href={waLink(settings.whatsapp, `Hello OptoTech, I'm interested in ${product.name} (${product.code}). Please share price and availability.`)} target="_blank" rel="noreferrer">
                    <WhatsAppIcon className="size-5" /> Ask
                  </a>
                </Button>
              </div>
              <button onClick={() => toast.success("Datasheet download started", { description: `${product.code}-datasheet.pdf (demo)` })} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
                <Download className="size-4" /> Download datasheet (PDF)
              </button>

              <div className="mt-8 grid grid-cols-3 gap-2 border-t pt-6 text-xs text-muted-foreground">
                <span className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:text-left">
                  <ShieldCheck className="size-5 text-brand" /> ISO 9001:2015
                </span>
                <span className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:text-left">
                  <FileText className="size-5 text-brand" /> OTDR report per drum
                </span>
                <span className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:text-left">
                  <Truck className="size-5 text-brand" /> Nationwide delivery
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <Container>
          <Tabs defaultValue="specs">
            <TabsList className="no-scrollbar h-auto w-full justify-start overflow-x-auto rounded-full p-1 sm:w-auto">
              <TabsTrigger value="specs" className="rounded-full px-5 py-2">Specifications</TabsTrigger>
              {hasLayers ? <TabsTrigger value="construction" className="rounded-full px-5 py-2">Construction</TabsTrigger> : null}
              <TabsTrigger value="apps" className="rounded-full px-5 py-2">Features & uses</TabsTrigger>
              <TabsTrigger value="video" className="rounded-full px-5 py-2">Video</TabsTrigger>
            </TabsList>
            <TabsContent value="specs" className="mt-6">
              <div className="overflow-hidden rounded-2xl border">
                <Table>
                  <TableBody>
                    {product.specs.map((s, i) => (
                      <TableRow key={s.label} className={cn(i % 2 === 0 && "bg-muted/40")}>
                        <TableCell className="w-1/2 py-3.5 font-medium text-slate-600 sm:w-1/3">{s.label}</TableCell>
                        <TableCell className="py-3.5 font-semibold whitespace-normal text-navy">{s.value}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            {hasLayers ? (
              <TabsContent value="construction" className="mt-6">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {product.layers.map((l, i) => (
                    <div key={i} className="flex gap-4 rounded-2xl border p-5">
                      <span className="size-10 shrink-0 rounded-full border-4 border-white shadow ring-1 ring-border" style={{ background: l.color }} />
                      <div>
                        <div className="font-semibold text-navy">
                          {i + 1}. {l.name}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{l.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            ) : null}
            <TabsContent value="apps" className="mt-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border p-6">
                  <div className="font-display text-lg font-semibold text-navy">Key features</div>
                  <ul className="mt-4 space-y-3">
                    {product.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                          <Check className="size-3" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border p-6">
                  <div className="font-display text-lg font-semibold text-navy">Typical applications</div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.applications.map((a) => (
                      <span key={a} className="rounded-full bg-muted px-3 py-1.5 text-sm text-navy">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="video" className="mt-6">
              <div className="relative overflow-hidden rounded-3xl bg-navy">
                {playing ? (
                  <video src={video} autoPlay controls playsInline className="aspect-video w-full" />
                ) : (
                  <button onClick={() => setPlaying(true)} className="group relative block aspect-video w-full">
                    <img src={category.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-20 items-center justify-center rounded-full bg-white text-navy shadow-xl transition group-hover:scale-110">
                        <Play className="size-8 fill-current" />
                      </span>
                    </span>
                  </button>
                )}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Product videos (or YouTube links) are attached to each product from the dashboard.</p>
            </TabsContent>
          </Tabs>
        </Container>
      </section>

      {related.length ? (
        <section className="bg-muted/40 py-16 pb-28 sm:pb-16">
          <Container>
            <div className="mb-8 flex items-end justify-between">
              <h2 className="font-display text-2xl font-semibold text-navy sm:text-3xl">More {category.name}</h2>
              <Link to={`/products?category=${category.id}`} className="text-sm font-semibold text-brand">
                View all
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-white/95 p-3 pb-safe backdrop-blur sm:hidden">
        <Button asChild variant="outline" size="icon" className="size-12 shrink-0 rounded-full">
          <Link to="/products" aria-label="Back">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <AddToQuoteDialog product={product}>
          <Button className="h-12 flex-1 rounded-full bg-brand text-base">{inCart ? "Update quote" : "Add to quote"}</Button>
        </AddToQuoteDialog>
        <Button asChild size="icon" className="size-12 shrink-0 rounded-full bg-whatsapp text-white">
          <a href={waLink(settings.whatsapp, `Hello OptoTech, I'm interested in ${product.name} (${product.code}).`)} target="_blank" rel="noreferrer" aria-label="WhatsApp">
            <WhatsAppIcon className="size-5" />
          </a>
        </Button>
      </div>
    </>
  )
}
