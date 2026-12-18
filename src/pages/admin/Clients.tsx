import { zodResolver } from "@hookform/resolvers/zod"
import { Building2, Globe, Mail, MapPin, MoreHorizontal, Pencil, Phone, Plus, Search, Trash2, Truck, UserPlus } from "lucide-react"
import { useMemo, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { PageHeader } from "@/components/admin/page-header"
import { normalizePkPhone, PK_PHONE, QuoteStatusBadge, WhatsAppGlyph } from "@/components/admin/core-ui"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { UNIT_LABEL } from "@/data/products"
import { fmtDate, initials, telLink, timeAgo, waLink } from "@/lib/format"
import type { Client } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

const TYPES = ["ISP", "Telecom operator", "Contractor", "EPC", "Utility", "Distributor", "Real estate", "Government", "Enterprise", "Other"]

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  company: z.string().trim().max(100),
  phone: z.string().trim().regex(PK_PHONE, "Use a Pakistani mobile number, e.g. +92 300 1234567"),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  city: z.string().trim().min(2, "City is required").max(60),
  address: z.string().trim().max(200),
  type: z.string().min(1, "Choose a type"),
  notes: z.string().max(500).optional(),
})
type FormValues = z.infer<typeof schema>

function ClientDialog({ open, onOpenChange, client }: { open: boolean; onOpenChange: (v: boolean) => void; client: Client | null }) {
  const upsertClient = useApp((s) => s.upsertClient)
  const defaults: FormValues = useMemo(
    () => (client ? { name: client.name, company: client.company, phone: client.phone, email: client.email, city: client.city, address: client.address, type: client.type, notes: client.notes ?? "" } : { name: "", company: "", phone: "", email: "", city: "", address: "", type: "ISP", notes: "" }),
    [client, open], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const form = useForm<FormValues>({ resolver: zodResolver(schema), values: defaults })
  const e = form.formState.errors
  const onSubmit = form.handleSubmit((v) => {
    const next: Client = client ? { ...client, ...v, phone: normalizePkPhone(v.phone) } : { ...v, phone: normalizePkPhone(v.phone), id: `cl-${Date.now()}`, createdAt: new Date().toISOString(), source: "manual" }
    upsertClient(next)
    toast.success(client ? "Client updated" : "Client added")
    onOpenChange(false)
  })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">{client ? "Edit client" : "Add client"}</DialogTitle>
          <DialogDescription>{client ? `Client since ${fmtDate(client.createdAt)}` : "Add a client you met offline or by phone."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} id="client-form">
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!e.name}>
                <FieldLabel htmlFor="c-name">Full name</FieldLabel>
                <Input id="c-name" aria-invalid={!!e.name} {...form.register("name")} />
                <FieldError errors={[e.name]} />
              </Field>
              <Field data-invalid={!!e.company}>
                <FieldLabel htmlFor="c-company">Company</FieldLabel>
                <Input id="c-company" {...form.register("company")} />
              </Field>
              <Field data-invalid={!!e.phone}>
                <FieldLabel htmlFor="c-phone">Mobile / WhatsApp</FieldLabel>
                <Input id="c-phone" inputMode="tel" placeholder="+92 3xx xxxxxxx" aria-invalid={!!e.phone} {...form.register("phone")} />
                <FieldError errors={[e.phone]} />
              </Field>
              <Field data-invalid={!!e.email}>
                <FieldLabel htmlFor="c-email">Email</FieldLabel>
                <Input id="c-email" type="email" aria-invalid={!!e.email} {...form.register("email")} />
                <FieldError errors={[e.email]} />
              </Field>
              <Field data-invalid={!!e.city}>
                <FieldLabel htmlFor="c-city">City</FieldLabel>
                <Input id="c-city" aria-invalid={!!e.city} {...form.register("city")} />
                <FieldError errors={[e.city]} />
              </Field>
              <Field data-invalid={!!e.type}>
                <FieldLabel>Client type</FieldLabel>
                <Controller
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="c-address">Address</FieldLabel>
              <Input id="c-address" {...form.register("address")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="c-notes">Internal notes</FieldLabel>
              <Textarea id="c-notes" rows={2} {...form.register("notes")} />
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="client-form">
            {client ? "Save changes" : "Add client"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ClientDetail({ client, onEdit }: { client: Client; onEdit: () => void }) {
  const quotes = useApp((s) => s.quotes)
  const deliveries = useApp((s) => s.deliveries)
  const products = useApp((s) => s.products)
  const cq = quotes.filter((q) => q.clientId === client.id)
  const cd = deliveries.filter((d) => d.clientId === client.id)
  return (
    <>
      <SheetHeader className="border-b p-5">
        <div className="flex items-center gap-3">
          <Avatar className="size-12">
            <AvatarFallback className="bg-navy font-semibold text-white">{initials(client.name)}</AvatarFallback>
          </Avatar>
          <div>
            <SheetTitle className="font-display text-xl">{client.name}</SheetTitle>
            <SheetDescription>
              {client.company || "Individual"} · {client.type}
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>
      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <div className="grid grid-cols-3 gap-2">
          <Button asChild className="bg-whatsapp text-white hover:bg-whatsapp/90">
            <a href={waLink(client.phone)} target="_blank" rel="noreferrer">
              <WhatsAppGlyph /> Chat
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={telLink(client.phone)}>
              <Phone /> Call
            </a>
          </Button>
          <Button variant="outline" onClick={onEdit}>
            <Pencil /> Edit
          </Button>
        </div>
        <div className="space-y-2 rounded-xl border p-4 text-sm">
          <div className="flex items-center gap-2">
            <Phone className="size-4 text-muted-foreground" /> {client.phone}
          </div>
          <div className="flex items-center gap-2">
            <Mail className="size-4 text-muted-foreground" /> {client.email || "—"}
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" /> {client.address || client.city}
          </div>
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-muted-foreground" /> Added {fmtDate(client.createdAt)} · {client.source === "website" ? "from website" : "manually"}
          </div>
          {client.notes ? <div className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">{client.notes}</div> : null}
        </div>

        <div>
          <div className="mb-2 text-sm font-semibold">Quote requests ({cq.length})</div>
          <div className="space-y-2">
            {cq.map((q) => (
              <Link key={q.id} to={`/admin/quotes?id=${q.id}`} className="block rounded-xl border p-3 transition hover:border-brand/40 hover:bg-brand/[0.02]">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{q.id}</span>
                  <QuoteStatusBadge status={q.status} />
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{timeAgo(q.createdAt)}</div>
                <ul className="mt-2 space-y-0.5 text-xs">
                  {q.items.map((it) => (
                    <li key={it.productId} className="flex justify-between gap-3">
                      <span className="truncate">{products.find((p) => p.id === it.productId)?.name ?? it.productId}</span>
                      <span className="shrink-0 text-muted-foreground">
                        {it.qty} {UNIT_LABEL[it.unit]}
                      </span>
                    </li>
                  ))}
                </ul>
              </Link>
            ))}
            {!cq.length ? <div className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">No quote requests yet</div> : null}
          </div>
        </div>

        <div>
          <div className="mb-2 text-sm font-semibold">Deliveries ({cd.length})</div>
          <div className="space-y-2">
            {cd.map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-xl border p-3 text-sm">
                <span className="flex size-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <Truck className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{d.id}</div>
                  <div className="truncate text-xs text-muted-foreground">{d.items}</div>
                </div>
                <Badge variant="outline" className="capitalize">
                  {d.status.replace("_", " ")}
                </Badge>
              </div>
            ))}
            {!cd.length ? <div className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">No deliveries yet</div> : null}
          </div>
        </div>
      </div>
    </>
  )
}

export default function Clients() {
  const clients = useApp((s) => s.clients)
  const quotes = useApp((s) => s.quotes)
  const deleteClient = useApp((s) => s.deleteClient)
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState("")
  const [type, setType] = useState("all")
  const [dialog, setDialog] = useState<{ open: boolean; client: Client | null }>({ open: false, client: null })
  const [toDelete, setToDelete] = useState<Client | null>(null)
  const detail = clients.find((c) => c.id === params.get("id"))

  const rows = useMemo(() => clients.filter((c) => (type === "all" || c.type === type) && `${c.name} ${c.company} ${c.phone} ${c.email} ${c.city}`.toLowerCase().includes(q.toLowerCase())), [clients, q, type])
  const types = useMemo(() => Array.from(new Set(clients.map((c) => c.type))), [clients])
  const quoteCount = (id: string) => quotes.filter((x) => x.clientId === id).length

  const Actions = ({ c }: { c: Client }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Actions" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onSelect={() => setDialog({ open: true, client: c })}>
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={waLink(c.phone)} target="_blank" rel="noreferrer">
            <WhatsAppGlyph /> WhatsApp
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(c)}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div>
      <PageHeader
        title="Clients"
        description="Everyone who has requested a quote on the website, plus clients you add manually."
        actions={
          <Button onClick={() => setDialog({ open: true, client: null })}>
            <UserPlus /> Add client
          </Button>
        }
      />
      <Card className="gap-0 overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:p-4">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, company, phone, city…" className="pl-9" />
          </div>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {types.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Client</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Quotes</TableHead>
                <TableHead>Source</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => setParams({ id: c.id })}>
                  <TableCell className="pl-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarFallback className="bg-brand/10 text-xs font-semibold text-brand">{initials(c.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{c.name}</div>
                        <div className="text-xs text-muted-foreground">{c.company || "Individual"}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{c.phone}</div>
                    <div className="text-xs text-muted-foreground">{c.email}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{c.city}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{c.type}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{quoteCount(c.id)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(c.source === "website" ? "border-brand/30 text-brand" : "text-muted-foreground")}>
                      {c.source === "website" ? "Website" : "Manual"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Actions c={c} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="divide-y md:hidden">
          {rows.map((c) => (
            <div key={c.id} className="flex items-center gap-3 p-4" onClick={() => setParams({ id: c.id })}>
              <Avatar className="size-10">
                <AvatarFallback className="bg-brand/10 text-xs font-semibold text-brand">{initials(c.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{c.name}</div>
                <div className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <Building2 className="size-3" /> {c.company || "Individual"} · {c.city}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {c.phone} · {quoteCount(c.id)} quotes
                </div>
              </div>
              <Actions c={c} />
            </div>
          ))}
        </div>
        {!rows.length ? (
          <div className="flex flex-col items-center gap-2 p-10 text-sm text-muted-foreground">
            No clients found
            <Button size="sm" variant="outline" onClick={() => setDialog({ open: true, client: null })}>
              <Plus /> Add client
            </Button>
          </div>
        ) : null}
      </Card>

      <ClientDialog open={dialog.open} client={dialog.client} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} />

      <Sheet open={!!detail} onOpenChange={(o) => !o && setParams({})}>
        <SheetContent className="w-full gap-0 p-0 sm:max-w-md">{detail ? <ClientDetail client={detail} onEdit={() => setDialog({ open: true, client: detail })} /> : null}</SheetContent>
      </Sheet>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>The client record is removed. Their past quote requests remain in Quote Requests.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (toDelete) deleteClient(toDelete.id)
                setToDelete(null)
                toast.success("Client deleted")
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
