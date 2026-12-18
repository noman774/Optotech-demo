import { zodResolver } from "@hookform/resolvers/zod"
import { Minus, Plus } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { UNIT_LABEL } from "@/data/products"
import type { Product, Unit } from "@/lib/types"
import { useApp } from "@/store/app-store"
import { ProductVisual } from "./product-card"

const schema = z.object({
  qty: z.number({ error: "Enter a quantity" }).positive("Quantity must be more than 0").max(100000, "That's a lot — contact us directly"),
  unit: z.string().min(1),
  variant: z.string().optional(),
  note: z.string().max(200, "Keep the note under 200 characters").optional(),
})
type Values = z.infer<typeof schema>

export function QtyStepper({ value, onChange, min = 1 }: { value: number; onChange: (n: number) => void; min?: number }) {
  return (
    <div className="flex h-10 items-center rounded-lg border bg-background">
      <button type="button" onClick={() => onChange(Math.max(min, (value || 0) - 1))} className="flex h-full w-10 items-center justify-center text-muted-foreground hover:text-foreground" aria-label="Decrease">
        <Minus className="size-4" />
      </button>
      <input type="number" inputMode="decimal" value={Number.isNaN(value) ? "" : value} onChange={(e) => onChange(e.target.valueAsNumber)} className="h-full w-16 [appearance:textfield] border-x bg-transparent text-center text-sm font-semibold outline-none [&::-webkit-inner-spin-button]:appearance-none" />
      <button type="button" onClick={() => onChange((value || 0) + 1)} className="flex h-full w-10 items-center justify-center text-muted-foreground hover:text-foreground" aria-label="Increase">
        <Plus className="size-4" />
      </button>
    </div>
  )
}

export function AddToQuoteDialog({ product, children }: { product: Product; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const existing = useApp((s) => s.cart.find((c) => c.productId === product.id))
  const addToCart = useApp((s) => s.addToCart)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: { qty: existing?.qty ?? 1, unit: existing?.unit ?? product.units[0], variant: existing?.variant ?? product.fiberCounts?.[0], note: existing?.note ?? "" },
  })

  const onSubmit = (v: Values) => {
    addToCart({ productId: product.id, qty: v.qty, unit: v.unit as Unit, variant: v.variant, note: v.note })
    setOpen(false)
    toast.success(`${product.name} added to your quote`, {
      description: `${v.qty} ${UNIT_LABEL[v.unit as Unit]}${v.variant ? ` · ${v.variant}` : ""}`,
      action: { label: "View quote", onClick: () => navigate("/quote") },
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mb-2 flex items-center gap-3">
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border">
              <ProductVisual product={product} />
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-display leading-snug">{product.name}</DialogTitle>
              <DialogDescription>{product.code} · Price on request</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            {product.fiberCounts?.length ? (
              <Controller
                control={form.control}
                name="variant"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Fibre count</FieldLabel>
                    <ToggleGroup type="single" variant="outline" value={field.value} onValueChange={(v) => v && field.onChange(v)} className="flex-wrap justify-start">
                      {product.fiberCounts!.map((f) => (
                        <ToggleGroupItem key={f} value={f} className="min-w-14 data-[state=on]:border-brand data-[state=on]:bg-brand data-[state=on]:text-white">
                          {f}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </Field>
                )}
              />
            ) : null}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="qty"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Quantity</FieldLabel>
                    <QtyStepper value={field.value} onChange={field.onChange} />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Unit</FieldLabel>
                    <ToggleGroup type="single" variant="outline" value={field.value} onValueChange={(v) => v && field.onChange(v)} className="justify-start">
                      {product.units.map((u) => (
                        <ToggleGroupItem key={u} value={u} className="h-10 px-3 data-[state=on]:border-brand data-[state=on]:bg-brand/10 data-[state=on]:text-brand">
                          {UNIT_LABEL[u]}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </Field>
                )}
              />
            </div>
            <Field data-invalid={!!form.formState.errors.note}>
              <FieldLabel htmlFor="note">Note (optional)</FieldLabel>
              <Textarea id="note" rows={2} placeholder="Sheath colour, drum length, printing…" {...form.register("note")} />
              <FieldError errors={[form.formState.errors.note]} />
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-6 gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-brand hover:bg-brand-deep">
              {existing ? "Update quote" : "Add to quote"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

