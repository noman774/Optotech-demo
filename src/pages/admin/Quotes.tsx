import { Building2, CalendarClock, Check, ChevronRight, Mail, MapPin, MessageSquareText, Phone, Search, Trash2, Truck } from "lucide-react"
import { useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { PageHeader } from "@/components/admin/page-header"
import { InfoRow, QUOTE_STATUS, QuoteStatusBadge, WhatsAppBubble, WhatsAppGlyph } from "@/components/admin/core-ui"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UNIT_LABEL } from "@/data/products"
import { fmtDate, fmtDateTime, initials, telLink, timeAgo, waLink } from "@/lib/format"
import type { Quote, QuoteStatus } from "@/lib/types"
import { useApp } from "@/store/app-store"

const TABS: ("all" | QuoteStatus)[] = ["all", "new", "contacted", "quoted", "won", "lost"]

function QuoteDetail({ quote, onClose }: { quote: Quote; onClose: () => void }) {
  const clients = useApp((s) => s.clients)
  const products = useApp((s) => s.products)
  const settings = useApp((s) => s.settings)
  const deliveries = useApp((s) => s.deliveries)
  const updateQuote = useApp((s) => s.updateQuote)
  const deleteQuote = useApp((s) => s.deleteQuote)
  const navigate = useNavigate()
  const client = clients.find((c) => c.id === quote.clientId)
  const linked = deliveries.filter((d) => d.quoteId === quote.id)

  const lines = quote.items.map((i) => {
    const p = products.find((x) => x.id === i.productId)
    return `• ${p?.name ?? i.productId}${i.variant ? ` (${i.variant})` : ""} — ${i.qty} ${i.unit}`
  })
  const waBody = `New quote from ${client?.name} (${client?.company || "Individual"})\nPhone: ${client?.phone}\nEmail: ${client?.email}\nCity: ${quote.deliveryCity ?? client?.city}\n\nItems:\n${lines.join("\n")}${quote.message ? `\n\nNote: ${quote.message}` : ""}`
  const replyText = `Assalam-o-Alaikum ${client?.name?.split(" ")[0]}, thank you for your quote request ${quote.id} with OptoTech Cables. `

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SheetHeader className="border-b p-5">
        <div className="flex items-center gap-2">
          <SheetTitle className="font-display text-xl">{quote.id}</SheetTitle>
          <QuoteStatusBadge status={quote.status} />
        </div>
        <SheetDescription>
          Received {fmtDateTime(quote.createdAt)} · via {quote.source}
        </SheetDescription>
      </SheetHeader>
      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={quote.status}
            onValueChange={(v) => {
              updateQuote(quote.id, { status: v as QuoteStatus })
              toast.success(`Marked as ${QUOTE_STATUS[v as QuoteStatus].label}`)
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(QUOTE_STATUS) as QuoteStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {QUOTE_STATUS[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => navigate(`/admin/deliveries?new=1&quote=${quote.id}`)}>
            <Truck /> Create delivery
          </Button>
        </div>

        {client ? (
          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-11">
                <AvatarFallback className="bg-brand/10 font-semibold text-brand">{initials(client.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="font-medium">{client.name}</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Building2 className="size-3" /> {client.company || "Individual"} · {client.type}
                </div>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to={`/admin/clients?id=${client.id}`}>
                  Profile <ChevronRight />
                </Link>
              </Button>
            </div>
            <div className="mt-3 grid gap-1.5 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="size-3.5" /> {client.phone}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="size-3.5" /> {client.email}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="size-3.5" /> {client.address}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button asChild className="bg-whatsapp text-white hover:bg-whatsapp/90">
                <a href={waLink(client.phone, replyText)} target="_blank" rel="noreferrer" onClick={() => quote.status === "new" && updateQuote(quote.id, { status: "contacted" })}>
                  <WhatsAppGlyph /> WhatsApp
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={telLink(client.phone)}>
                  <Phone /> Call
                </a>
              </Button>
            </div>
          </div>
        ) : null}

        <div>
          <div className="mb-2 text-sm font-semibold">Requested products ({quote.items.length})</div>
          <div className="divide-y rounded-xl border">
            {quote.items.map((it) => {
              const p = products.find((x) => x.id === it.productId)
              return (
                <div key={it.productId} className="flex items-center gap-3 p-3">
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-slate-50">
                    {p?.image ? <img src={p.image} alt="" className="h-full w-full object-cover" /> : p?.layers.length ? <CableArt layers={p.layers} className="w-[150%] max-w-none" /> : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{p?.name ?? "Removed product"}</div>
                    <div className="text-xs text-muted-foreground">
                      {p?.code}
                      {it.variant ? ` · ${it.variant}` : ""}
                      {it.note ? ` · “${it.note}”` : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-semibold text-navy">{it.qty}</div>
                    <div className="text-[11px] text-muted-foreground">{UNIT_LABEL[it.unit]}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl border px-4 py-2">
          <InfoRow label="Delivery city">{quote.deliveryCity ?? client?.city ?? "—"}</InfoRow>
          <InfoRow label="Required by">{quote.requiredBy ? fmtDate(quote.requiredBy) : "Flexible"}</InfoRow>
          <InfoRow label="Deliveries">{linked.length ? linked.map((d) => d.id).join(", ") : "None yet"}</InfoRow>
        </div>

        {quote.message ? (
          <div className="rounded-xl bg-muted/60 p-4 text-sm">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <MessageSquareText className="size-3.5" /> Client's message
            </div>
            {quote.message}
          </div>
        ) : null}

        <div>
          <div className="mb-2 flex items-center justify-between text-sm font-semibold">
            WhatsApp sent to business
            {quote.whatsappSent ? (
              <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700">
                <Check /> Delivered to {settings.whatsapp}
              </Badge>
            ) : null}
          </div>
          <div className="rounded-xl bg-[#efeae2] bg-[radial-gradient(#d6cfc4_1px,transparent_1px)] [background-size:16px_16px] p-4">
            <WhatsAppBubble title={`New quote request ${quote.id}`} body={waBody} at={quote.createdAt} />
          </div>
        </div>
      </div>
      <div className="flex justify-between border-t p-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="text-destructive hover:text-destructive">
              <Trash2 /> Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {quote.id}?</AlertDialogTitle>
              <AlertDialogDescription>The request is removed from the dashboard. The client record stays.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-white hover:bg-destructive/90"
                onClick={() => {
                  deleteQuote(quote.id)
                  onClose()
                  toast.success("Quote request deleted")
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  )
}

export default function Quotes() {
  const quotes = useApp((s) => s.quotes)
  const clients = useApp((s) => s.clients)
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<(typeof TABS)[number]>("all")
  const [q, setQ] = useState("")
  const openId = params.get("id")
  const open = quotes.find((x) => x.id === openId)

  const rows = useMemo(
    () =>
      quotes.filter((x) => {
        const c = clients.find((cl) => cl.id === x.clientId)
        return (tab === "all" || x.status === tab) && `${x.id} ${c?.name} ${c?.company} ${c?.phone} ${x.deliveryCity}`.toLowerCase().includes(q.toLowerCase())
      }),
    [quotes, clients, tab, q],
  )
  const count = (t: (typeof TABS)[number]) => (t === "all" ? quotes.length : quotes.filter((x) => x.status === t).length)
  const openQuote = (id: string) => setParams({ id })

  return (
    <div>
      <PageHeader title="Quote Requests" description="Every cart submitted on the website lands here and on the business WhatsApp. Pricing and orders are handled by your team." />

      <Card className="gap-0 overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b p-3 sm:p-4 xl:flex-row xl:items-center xl:justify-between">
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="min-w-0">
            <TabsList className="no-scrollbar w-full justify-start overflow-x-auto sm:w-fit">
              {TABS.map((t) => (
                <TabsTrigger key={t} value={t} className="gap-1.5">
                  {t === "all" ? "All" : QUOTE_STATUS[t].label}
                  <span className="rounded-full bg-background/70 px-1.5 text-[10px] text-muted-foreground">{count(t)}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative xl:w-72">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search RFQ, client, phone…" className="pl-9" />
          </div>
        </div>

        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Request</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead className="pr-4 text-right">Received</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((x) => {
                const c = clients.find((cl) => cl.id === x.clientId)
                return (
                  <TableRow key={x.id} className="cursor-pointer" onClick={() => openQuote(x.id)}>
                    <TableCell className="pl-4 font-medium">
                      {x.id}
                      {x.status === "new" ? <span className="ml-2 inline-block size-1.5 rounded-full bg-signal align-middle" /> : null}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{c?.name}</div>
                      <div className="text-xs text-muted-foreground">{c?.company}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{x.items.length} items</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{x.deliveryCity ?? c?.city}</TableCell>
                    <TableCell>
                      <QuoteStatusBadge status={x.status} />
                    </TableCell>
                    <TableCell>{x.whatsappSent ? <WhatsAppGlyph className="text-[#25D366]" /> : <span className="text-xs text-muted-foreground">—</span>}</TableCell>
                    <TableCell className="pr-4 text-right text-muted-foreground">{timeAgo(x.createdAt)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        <div className="divide-y md:hidden">
          {rows.map((x) => {
            const c = clients.find((cl) => cl.id === x.clientId)
            return (
              <button key={x.id} onClick={() => openQuote(x.id)} className="flex w-full items-start gap-3 p-4 text-left">
                <Avatar className="size-10">
                  <AvatarFallback className="bg-brand/10 text-xs font-semibold text-brand">{initials(c?.name ?? "?")}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{c?.name}</span>
                    <QuoteStatusBadge status={x.status} />
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {x.id} · {c?.company}
                  </div>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{x.items.length} items</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {x.deliveryCity ?? c?.city}
                    </span>
                    <span className="flex items-center gap-1">
                      <CalendarClock className="size-3" />
                      {timeAgo(x.createdAt)}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
        {!rows.length ? <div className="p-10 text-center text-sm text-muted-foreground">No quote requests here yet.</div> : null}
      </Card>

      <Sheet open={!!open} onOpenChange={(o) => !o && setParams({})}>
        <SheetContent className="w-full gap-0 p-0 sm:max-w-xl">{open ? <QuoteDetail quote={open} onClose={() => setParams({})} /> : null}</SheetContent>
      </Sheet>
    </div>
  )
}
