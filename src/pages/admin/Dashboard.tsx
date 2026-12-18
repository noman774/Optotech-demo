import { startOfWeek, subWeeks, format } from "date-fns"
import { ArrowRight, FilePlus2, FileText, MapPinned, Megaphone, Package, PencilRuler, Truck, Users } from "lucide-react"
import { motion } from "motion/react"
import { useMemo } from "react"
import { Link } from "react-router-dom"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { PageHeader, StatCard } from "@/components/admin/page-header"
import { QuoteStatusBadge, WhatsAppGlyph } from "@/components/admin/core-ui"
import { MapView, type MapMarker, type MapRoute } from "@/components/common/map-view"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { timeAgo } from "@/lib/format"
import { ridePosition, useNow } from "@/lib/ride"
import { useApp } from "@/store/app-store"

const BASE_WEEKLY = [6, 9, 7, 11, 10, 13, 12, 9]

const areaConfig = { requests: { label: "Quote requests", color: "var(--chart-1)" }, won: { label: "Won", color: "var(--chart-2)" } } satisfies ChartConfig
const barConfig = { qty: { label: "Line items", color: "var(--chart-1)" } } satisfies ChartConfig

export default function Dashboard() {
  const quotes = useApp((s) => s.quotes)
  const clients = useApp((s) => s.clients)
  const products = useApp((s) => s.products)
  const categories = useApp((s) => s.categories)
  const deliveries = useApp((s) => s.deliveries)
  const staff = useApp((s) => s.staff)
  const notifications = useApp((s) => s.notifications)
  const now = useNow(2000)

  const weekAgo = Date.now() - 7 * 86400_000
  const newThisWeek = quotes.filter((q) => new Date(q.createdAt).getTime() > weekAgo).length
  const live = deliveries.filter((d) => d.status === "in_progress")
  const completed = deliveries.filter((d) => d.status === "completed").length
  const activeProducts = products.filter((p) => p.status === "active").length

  const weekly = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 })
    return BASE_WEEKLY.map((base, i) => {
      const wkStart = subWeeks(start, 7 - i)
      const wkEnd = subWeeks(start, 6 - i)
      const real = quotes.filter((q) => {
        const t = new Date(q.createdAt)
        return t >= wkStart && t < wkEnd
      })
      return { week: format(wkStart, "d MMM"), requests: base + real.length, won: Math.round(base * 0.35) + real.filter((q) => q.status === "won").length }
    })
  }, [quotes])

  const byCategory = useMemo(() => {
    const counts: Record<string, number> = {}
    quotes.forEach((q) =>
      q.items.forEach((it) => {
        const p = products.find((x) => x.id === it.productId)
        if (p) counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1
      }),
    )
    return categories.map((c) => ({ name: c.name.replace(" Cables", "").replace("Fittings & ", ""), qty: counts[c.id] ?? 0 })).sort((a, b) => b.qty - a.qty)
  }, [quotes, products, categories])

  const markers: MapMarker[] = []
  const routes: MapRoute[] = []
  live.forEach((d) => {
    const r = ridePosition(d, now)
    const st = staff.find((s) => s.id === d.staffId)
    routes.push({ id: d.id, coords: d.route.coords, color: "#1E6FD9", weight: 5 })
    markers.push({ id: d.id + "-a", pos: [d.pickup.lat, d.pickup.lng], kind: "pickup", label: d.pickup.name })
    markers.push({ id: d.id + "-b", pos: [d.dropoff.lat, d.dropoff.lng], kind: "drop", label: d.dropoff.name })
    markers.push({ id: d.id + "-v", pos: r.pos, kind: "vehicle", label: `${st?.name} · ${d.id}`, photo: st?.avatar })
  })
  const fit = live.flatMap((d) => [[d.pickup.lat, d.pickup.lng] as [number, number], [d.dropoff.lat, d.dropoff.lng] as [number, number]])

  return (
    <div>
      <PageHeader
        title="Good day, Admin"
        description="Here's what's happening across the website, sales and deliveries."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/admin/content?page=home">
                <PencilRuler /> Edit homepage
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/posts?new=1">
                <Megaphone /> New post
              </Link>
            </Button>
            <Button asChild>
              <Link to="/admin/deliveries?new=1">
                <Truck /> New delivery
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[
          { label: "New quotes this week", value: newThisWeek, hint: `${quotes.filter((q) => q.status === "new").length} awaiting first contact`, icon: FileText, tone: "signal" as const },
          { label: "Clients", value: clients.length, hint: `${clients.filter((c) => c.source === "website").length} came from the website`, icon: Users, tone: "brand" as const },
          { label: "Deliveries in progress", value: live.length, hint: `${completed} completed in total`, icon: Truck, tone: "green" as const },
          { label: "Products live", value: activeProducts, hint: `${categories.length} categories`, icon: Package, tone: "amber" as const },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Quote requests</CardTitle>
            <CardDescription>Last 8 weeks · website cart + manual entries</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <ChartContainer config={areaConfig} className="aspect-auto h-64 w-full">
              <AreaChart data={weekly} margin={{ left: -16, right: 8 }}>
                <defs>
                  <linearGradient id="fillReq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-requests)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-requests)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="fillWon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-won)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-won)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} width={40} fontSize={11} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                <Area dataKey="requests" type="monotone" stroke="var(--color-requests)" strokeWidth={2.5} fill="url(#fillReq)" />
                <Area dataKey="won" type="monotone" stroke="var(--color-won)" strokeWidth={2} fill="url(#fillWon)" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Most requested</CardTitle>
            <CardDescription>Quote line items by category</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <ChartContainer config={barConfig} className="aspect-auto h-64 w-full">
              <BarChart data={byCategory} layout="vertical" margin={{ left: 0, right: 12 }}>
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={110} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey="qty" fill="var(--color-qty)" radius={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Live deliveries
              {live.length ? (
                <span className="relative flex size-2">
                  <span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-emerald-500" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
              ) : null}
            </CardTitle>
            <CardDescription>{live.length ? `${live.length} vehicle${live.length > 1 ? "s" : ""} on the road right now` : "No vehicles on the road"}</CardDescription>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link to="/admin/tracking">
                  <MapPinned /> Open tracking
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <MapView className="h-72 sm:h-80" markers={markers} routes={routes} fit={fit} fitKey={live.map((d) => d.id).join(",")} scrollWheelZoom={false} />
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {live.map((d) => {
                const r = ridePosition(d, now)
                const st = staff.find((s) => s.id === d.staffId)
                return (
                  <div key={d.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <img src={st?.avatar} alt="" className="size-9 rounded-full object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {st?.name} · <span className="text-muted-foreground">{d.id}</span>
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {d.pickup.name} → {d.dropoff.name}
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-gradient-to-r from-brand to-signal transition-all" style={{ width: `${Math.round(r.progress * 100)}%` }} />
                      </div>
                    </div>
                    <div className="text-right text-xs font-semibold text-navy">{Math.round(r.progress * 100)}%</div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>WhatsApp activity</CardTitle>
            <CardDescription>Messages sent by the system</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/notifications">
                  All <ArrowRight />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="flex gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-whatsapp/15 text-[#128C7E]">
                  <WhatsAppGlyph />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{n.title}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    to {n.toName} · {timeAgo(n.at)}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4 sm:mt-6">
        <CardHeader>
          <CardTitle>Recent quote requests</CardTitle>
          <CardDescription>Submitted from the website quote cart</CardDescription>
          <CardAction>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/quotes">
                <FilePlus2 /> View all
              </Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6 sm:pl-2">Request</TableHead>
                <TableHead>Client</TableHead>
                <TableHead className="hidden md:table-cell">Items</TableHead>
                <TableHead className="hidden md:table-cell">City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Received</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quotes.slice(0, 6).map((q) => {
                const c = clients.find((x) => x.id === q.clientId)
                return (
                  <TableRow key={q.id}>
                    <TableCell className="pl-6 font-medium sm:pl-2">
                      <Link to={`/admin/quotes?id=${q.id}`} className="hover:text-brand">
                        {q.id}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-[140px] truncate font-medium sm:max-w-none">{c?.name}</div>
                      <div className="hidden text-xs text-muted-foreground sm:block">{c?.company}</div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="secondary">{q.items.length} items</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{q.deliveryCity ?? c?.city}</TableCell>
                    <TableCell>
                      <QuoteStatusBadge status={q.status} />
                    </TableCell>
                    <TableCell className="hidden text-right text-muted-foreground sm:table-cell">{timeAgo(q.createdAt)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
