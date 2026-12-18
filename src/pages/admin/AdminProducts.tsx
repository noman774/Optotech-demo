import { zodResolver } from "@hookform/resolvers/zod"
import { ExternalLink, ImagePlus, MoreHorizontal, Pencil, Plus, Search, Sparkles, Star, Trash2, X } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { PageHeader } from "@/components/admin/page-header"
import { CableArt } from "@/components/common/cable-art"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { UNIT_LABEL } from "@/data/products"
import type { Product, Unit } from "@/lib/types"
import { imageToDataUrl } from "@/lib/upload"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

const UNITS: Unit[] = ["km", "m", "drum", "pcs", "box"]

const schema = z.object({
  name: z.string().trim().min(3, "Product name is required").max(90),
  code: z.string().trim().min(2, "Product code is required").max(30),
  categoryId: z.string().min(1, "Choose a category"),
  tagline: z.string().trim().min(5, "Add a short tagline").max(120),
  description: z.string().trim().min(20, "Description should be at least 20 characters").max(1200),
  image: z.string().optional(),
  units: z.array(z.enum(["km", "m", "drum", "pcs", "box"])).min(1, "Pick at least one ordering unit"),
  fiberCounts: z.string().max(200).optional(),
  specs: z.array(z.object({ label: z.string().trim().min(1, "Label required"), value: z.string().trim().min(1, "Value required") })).min(1, "Add at least one specification"),
  features: z.string().max(500).optional(),
  applications: z.string().max(300).optional(),
  featured: z.boolean(),
  isNew: z.boolean(),
  active: z.boolean(),
})
type FormValues = z.infer<typeof schema>

const list = (s?: string) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean)
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

function Thumb({ p, className }: { p: Product; className?: string }) {
  return (
    <div className={cn("flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-gradient-to-br from-slate-50 to-slate-100", className)}>
      {p.image ? <img src={p.image} alt="" className="h-full w-full object-cover" /> : p.layers.length ? <CableArt layers={p.layers} className="w-[140%] max-w-none" /> : <Sparkles className="size-4 text-muted-foreground" />}
    </div>
  )
}

function ProductSheet({ open, onOpenChange, product }: { open: boolean; onOpenChange: (v: boolean) => void; product: Product | null }) {
  const categories = useApp((s) => s.categories)
  const upsertProduct = useApp((s) => s.upsertProduct)
  const fileRef = useRef<HTMLInputElement>(null)
  const defaults: FormValues = useMemo(
    () =>
      product
        ? {
            name: product.name,
            code: product.code,
            categoryId: product.categoryId,
            tagline: product.tagline,
            description: product.description,
            image: product.image ?? "",
            units: product.units,
            fiberCounts: (product.fiberCounts ?? []).join(", "),
            specs: product.specs,
            features: product.features.join(", "),
            applications: product.applications.join(", "),
            featured: !!product.featured,
            isNew: !!product.isNew,
            active: product.status === "active",
          }
        : { name: "", code: "", categoryId: "", tagline: "", description: "", image: "", units: ["km", "drum"], fiberCounts: "", specs: [{ label: "Fibre count", value: "" }], features: "", applications: "", featured: false, isNew: true, active: true },
    [product, open], // eslint-disable-line react-hooks/exhaustive-deps
  )

  const form = useForm<FormValues>({ resolver: zodResolver(schema), values: defaults })
  const specs = useFieldArray({ control: form.control, name: "specs" })
  const e = form.formState.errors
  const image = form.watch("image")

  const onSubmit = form.handleSubmit((v) => {
    const base: Product = product ?? ({ id: `prd-${Date.now()}`, gallery: [], layers: [], visual: "photo" } as unknown as Product)
    const next: Product = {
      ...base,
      name: v.name,
      code: v.code,
      slug: slugify(`${v.code}-${v.name}`),
      categoryId: v.categoryId,
      tagline: v.tagline,
      description: v.description,
      image: v.image || undefined,
      units: v.units,
      fiberCounts: list(v.fiberCounts).length ? list(v.fiberCounts) : undefined,
      specs: v.specs,
      highlights: v.specs.slice(0, 4),
      features: list(v.features),
      applications: list(v.applications),
      featured: v.featured,
      isNew: v.isNew,
      status: v.active ? "active" : "draft",
      visual: base.layers.length ? base.visual : "photo",
    }
    upsertProduct(next)
    toast.success(product ? "Product updated" : "Product added", { description: `${next.name} is ${next.status === "active" ? "live on the website" : "saved as a draft"}.` })
    onOpenChange(false)
  })

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-2xl">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="font-display text-xl">{product ? "Edit product" : "Add product"}</SheetTitle>
          <SheetDescription>{product ? product.code : "New products appear in the catalogue as soon as they're live."}</SheetDescription>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-7 overflow-y-auto p-5">
            <FieldSet>
              <FieldLegend>Basics</FieldLegend>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
                  <Field data-invalid={!!e.name}>
                    <FieldLabel htmlFor="name">Product name</FieldLabel>
                    <Input id="name" aria-invalid={!!e.name} placeholder="e.g. ADSS Cable — 100 m Span" {...form.register("name")} />
                    <FieldError errors={[e.name]} />
                  </Field>
                  <Field data-invalid={!!e.code}>
                    <FieldLabel htmlFor="code">Code / SKU</FieldLabel>
                    <Input id="code" aria-invalid={!!e.code} placeholder="ADSS-24F-100" {...form.register("code")} />
                    <FieldError errors={[e.code]} />
                  </Field>
                </div>
                <Field data-invalid={!!e.categoryId}>
                  <FieldLabel>Category</FieldLabel>
                  <Controller
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full" aria-invalid={!!e.categoryId}>
                          <SelectValue placeholder="Choose a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError errors={[e.categoryId]} />
                </Field>
                <Field data-invalid={!!e.tagline}>
                  <FieldLabel htmlFor="tagline">Tagline</FieldLabel>
                  <Input id="tagline" aria-invalid={!!e.tagline} {...form.register("tagline")} />
                  <FieldError errors={[e.tagline]} />
                </Field>
                <Field data-invalid={!!e.description}>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea id="description" rows={4} aria-invalid={!!e.description} {...form.register("description")} />
                  <FieldError errors={[e.description]} />
                </Field>
              </FieldGroup>
            </FieldSet>

            <FieldSet>
              <FieldLegend>Product image</FieldLegend>
              <div className="flex items-center gap-4">
                <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                  {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : product?.layers.length ? <CableArt layers={product.layers} className="w-[150%] max-w-none" /> : <ImagePlus className="size-6 text-muted-foreground" />}
                </div>
                <div className="space-y-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (ev) => {
                      const f = ev.target.files?.[0]
                      if (f) form.setValue("image", await imageToDataUrl(f, 1200), { shouldDirty: true })
                    }}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                      <ImagePlus /> Upload photo
                    </Button>
                    {image ? (
                      <Button type="button" variant="ghost" size="sm" onClick={() => form.setValue("image", "", { shouldDirty: true })}>
                        <X /> Remove
                      </Button>
                    ) : null}
                  </div>
                  <FieldDescription>Cables without a photo show the interactive cut-away illustration automatically.</FieldDescription>
                </div>
              </div>
            </FieldSet>

            <FieldSet>
              <FieldLegend>Ordering</FieldLegend>
              <FieldGroup>
                <Field data-invalid={!!e.units}>
                  <FieldLabel>Units customers can request</FieldLabel>
                  <Controller
                    control={form.control}
                    name="units"
                    render={({ field }) => (
                      <div className="flex flex-wrap gap-2">
                        {UNITS.map((u) => {
                          const checked = field.value.includes(u)
                          return (
                            <label key={u} className={cn("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition", checked && "border-brand/40 bg-brand/5")}>
                              <Checkbox checked={checked} onCheckedChange={(c) => field.onChange(c ? [...field.value, u] : field.value.filter((x) => x !== u))} />
                              {UNIT_LABEL[u]}
                            </label>
                          )
                        })}
                      </div>
                    )}
                  />
                  <FieldError errors={[e.units as { message?: string } | undefined]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="fiberCounts">Fibre count options</FieldLabel>
                  <Input id="fiberCounts" placeholder="12F, 24F, 48F" {...form.register("fiberCounts")} />
                  <FieldDescription>Comma separated. Shown as a selector in the quote cart.</FieldDescription>
                </Field>
              </FieldGroup>
            </FieldSet>

            <FieldSet>
              <div className="flex items-center justify-between">
                <FieldLegend>Technical specifications</FieldLegend>
                <Button type="button" variant="outline" size="xs" onClick={() => specs.append({ label: "", value: "" })}>
                  <Plus /> Add row
                </Button>
              </div>
              <div className="space-y-2">
                {specs.fields.map((s, i) => (
                  <div key={s.id} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <Input placeholder="Label" aria-invalid={!!e.specs?.[i]?.label} {...form.register(`specs.${i}.label`)} />
                    <Input placeholder="Value" aria-invalid={!!e.specs?.[i]?.value} {...form.register(`specs.${i}.value`)} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => specs.remove(i)} disabled={specs.fields.length === 1} aria-label="Remove row">
                      <Trash2 />
                    </Button>
                  </div>
                ))}
                {e.specs ? <p className="text-sm text-destructive">Complete every specification row.</p> : null}
              </div>
            </FieldSet>

            <FieldSet>
              <FieldLegend>Features & applications</FieldLegend>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="features">Key features</FieldLabel>
                  <Textarea id="features" rows={2} placeholder="No messenger needed, Install on live lines" {...form.register("features")} />
                  <FieldDescription>Comma separated.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="applications">Applications</FieldLabel>
                  <Input id="applications" placeholder="Pole routes, ISP aerial" {...form.register("applications")} />
                </Field>
              </FieldGroup>
            </FieldSet>

            <FieldSet>
              <FieldLegend>Visibility</FieldLegend>
              <div className="grid gap-2 sm:grid-cols-3">
                {(
                  [
                    ["active", "Live on website", "Off = draft"],
                    ["featured", "Featured", "Shown on homepage"],
                    ["isNew", "New badge", "Highlights launches"],
                  ] as const
                ).map(([name, label, hint]) => (
                  <Controller
                    key={name}
                    control={form.control}
                    name={name}
                    render={({ field }) => (
                      <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3">
                        <span>
                          <span className="block text-sm font-medium">{label}</span>
                          <span className="block text-xs text-muted-foreground">{hint}</span>
                        </span>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </label>
                    )}
                  />
                ))}
              </div>
            </FieldSet>
          </div>
          <SheetFooter className="flex-row justify-end gap-2 border-t p-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{product ? "Save changes" : "Add product"}</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

export default function AdminProducts() {
  const products = useApp((s) => s.products)
  const categories = useApp((s) => s.categories)
  const deleteProduct = useApp((s) => s.deleteProduct)
  const upsertProduct = useApp((s) => s.upsertProduct)
  const [tab, setTab] = useState("products")
  const [q, setQ] = useState("")
  const [cat, setCat] = useState("all")
  const [status, setStatus] = useState("all")
  const [editing, setEditing] = useState<Product | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toDelete, setToDelete] = useState<Product | null>(null)

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          (cat === "all" || p.categoryId === cat) &&
          (status === "all" || (status === "featured" ? p.featured : p.status === status)) &&
          `${p.name} ${p.code} ${p.tagline}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [products, cat, status, q],
  )
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? id
  const openNew = () => {
    setEditing(null)
    setSheetOpen(true)
  }
  const openEdit = (p: Product) => {
    setEditing(p)
    setSheetOpen(true)
  }
  const toggle = (p: Product) => {
    upsertProduct({ ...p, status: p.status === "active" ? "draft" : "active" })
    toast.success(p.status === "active" ? "Moved to draft" : "Published")
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${products.length} products in ${categories.length} categories — everything here powers the public catalogue.`}
        actions={
          <Button onClick={openNew}>
            <Plus /> Add product
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="mt-4">
          <Card className="gap-0 overflow-hidden p-0">
            <div className="flex flex-col gap-3 border-b p-3 sm:p-4 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or code…" className="pl-9" />
              </div>
              <div className="flex gap-2">
                <Select value={cat} onValueChange={setCat}>
                  <SelectTrigger className="w-full lg:w-52">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-full lg:w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All status</SelectItem>
                    <SelectItem value="active">Live</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="featured">Featured</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id} className="cursor-pointer" onClick={() => openEdit(p)}>
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          <Thumb p={p} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-medium">
                              <span className="max-w-[320px] truncate">{p.name}</span>
                              {p.featured ? <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" /> : null}
                              {p.isNew ? <Badge className="h-4 bg-signal px-1.5 text-[10px] text-white">NEW</Badge> : null}
                            </div>
                            <div className="font-mono text-xs text-muted-foreground">{p.code}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{catName(p.categoryId)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{p.units.join(" · ")}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={p.status === "active" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700" : "text-muted-foreground"}>
                          {p.status === "active" ? "Live" : "Draft"}
                        </Badge>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <RowMenu p={p} onEdit={() => openEdit(p)} onDelete={() => setToDelete(p)} onToggle={() => toggle(p)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="divide-y md:hidden">
              {filtered.map((p) => (
                <div key={p.id} className="flex items-center gap-3 p-3" onClick={() => openEdit(p)}>
                  <Thumb p={p} className="size-14" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{p.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {p.code} · {catName(p.categoryId)}
                    </div>
                    <div className="mt-1 flex gap-1">
                      <Badge variant="outline" className={cn("h-5 text-[10px]", p.status === "active" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700" : "")}>
                        {p.status === "active" ? "Live" : "Draft"}
                      </Badge>
                      {p.featured ? (
                        <Badge variant="secondary" className="h-5 text-[10px]">
                          Featured
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <RowMenu p={p} onEdit={() => openEdit(p)} onDelete={() => setToDelete(p)} onToggle={() => toggle(p)} />
                  </div>
                </div>
              ))}
            </div>
            {!filtered.length ? <div className="p-10 text-center text-sm text-muted-foreground">No products match your filters.</div> : null}
            <div className="border-t px-4 py-2.5 text-xs text-muted-foreground">
              Showing {filtered.length} of {products.length}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((c) => {
              const count = products.filter((p) => p.categoryId === c.id).length
              return (
                <Card key={c.id} className="gap-0 overflow-hidden p-0">
                  <div className="relative h-36">
                    <img src={c.image} alt="" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-transparent" />
                    <div className="absolute bottom-3 left-4 text-white">
                      <div className="font-display text-lg font-semibold">{c.name}</div>
                      <div className="text-xs text-white/70">{c.short}</div>
                    </div>
                    <Badge className="absolute top-3 right-3 bg-white/90 text-navy">{count} products</Badge>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <p className="line-clamp-2 text-xs text-muted-foreground">{c.description}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCat(c.id)
                        setTab("products")
                      }}
                    >
                      View
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>

      <ProductSheet open={sheetOpen} onOpenChange={setSheetOpen} product={editing} />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>The product is removed from the catalogue and can no longer be added to quotes. Existing quote requests keep their history.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (toDelete) deleteProduct(toDelete.id)
                toast.success("Product deleted")
                setToDelete(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function RowMenu({ p, onEdit, onDelete, onToggle }: { p: Product; onEdit: () => void; onDelete: () => void; onToggle: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Actions">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEdit}>
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer">
            <ExternalLink /> View on website
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onToggle}>{p.status === "active" ? "Move to draft" : "Publish"}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
