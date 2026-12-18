import { ArrowUpRight, Check, Plus } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"
import { CableArt } from "@/components/common/cable-art"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"
import { AddToQuoteDialog } from "./add-to-quote"

export function ProductVisual({ product, className, interactive }: { product: Product; className?: string; interactive?: boolean }) {
  const category = useApp((s) => s.categories.find((c) => c.id === product.categoryId))
  if (product.image || product.visual === "photo" || !product.layers.length) {
    return <img src={product.image ?? category?.image} alt={product.name} loading="lazy" className={cn("h-full w-full object-cover", className)} />
  }
  return (
    <div className={cn("flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-50 to-sky-50 px-4 text-navy", className)}>
      <CableArt layers={product.layers} interactive={interactive} />
    </div>
  )
}

export function ProductCard({ product, index = 0, compact }: { product: Product; index?: number; compact?: boolean }) {
  const category = useApp((s) => s.categories.find((c) => c.id === product.categoryId))
  const inCart = useApp((s) => s.cart.some((c) => c.productId === product.id))
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.06 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10"
    >
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
          <ProductVisual product={product} />
        </div>
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.isNew ? <Badge className="bg-signal text-white">New</Badge> : null}
          {product.featured ? <Badge variant="secondary" className="bg-white/90 text-navy backdrop-blur">Popular</Badge> : null}
        </div>
        <span className="absolute top-3 right-3 flex size-8 translate-y-1 items-center justify-center rounded-full bg-white/90 text-navy opacity-0 shadow transition group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wider uppercase">
          <span className="truncate" style={{ color: category?.accent }}>
            {category?.name}
          </span>
          <span className="shrink-0 text-muted-foreground">{product.code}</span>
        </div>
        <Link to={`/products/${product.slug}`} className="font-display text-base leading-snug font-semibold text-navy hover:text-brand">
          {product.name}
        </Link>
        {!compact ? <p className="line-clamp-2 text-sm text-muted-foreground">{product.tagline}</p> : null}
        {!compact ? (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {product.highlights.slice(0, 2).map((h) => (
              <span key={h.label} className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-slate-600">
                <span className="text-muted-foreground">{h.label}:</span> {h.value}
              </span>
            ))}
          </div>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-xs text-muted-foreground">Price on request</span>
          <AddToQuoteDialog product={product}>
            <Button size="sm" variant={inCart ? "secondary" : "default"} className={cn("rounded-full", !inCart && "bg-brand hover:bg-brand-deep")}>
              {inCart ? <Check className="size-4" /> : <Plus className="size-4" />}
              {inCart ? "In quote" : "Add to quote"}
            </Button>
          </AddToQuoteDialog>
        </div>
      </div>
    </motion.article>
  )
}
