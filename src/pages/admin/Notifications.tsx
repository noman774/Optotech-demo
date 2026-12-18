import { ArrowLeft, Building2, Lock, Mail, Search } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { PageHeader } from "@/components/admin/page-header"
import { WhatsAppBubble, WhatsAppGlyph } from "@/components/admin/core-ui"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fmtDate, fmtTime, initials } from "@/lib/format"
import type { Notification } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

type Filter = "all" | "lead" | "dispatch" | "ride" | "email"

const FILTERS: { v: Filter; label: string }[] = [
  { v: "all", label: "All" },
  { v: "lead", label: "Leads" },
  { v: "dispatch", label: "Dispatch" },
  { v: "ride", label: "Rides" },
  { v: "email", label: "Email" },
]

const match = (n: Notification, f: Filter) => (f === "all" ? true : f === "email" ? n.channel === "email" : n.channel !== "email" && n.kind === f)

export default function Notifications() {
  const notifications = useApp((s) => s.notifications)
  const staff = useApp((s) => s.staff)
  const markAllRead = useApp((s) => s.markAllRead)
  const [filter, setFilter] = useState<Filter>("all")
  const [q, setQ] = useState("")
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const t = setTimeout(markAllRead, 1200)
    return () => clearTimeout(t)
  }, [markAllRead, notifications.length])

  const convos = useMemo(() => {
    const map = new Map<string, { key: string; to: string; toName: string; channel: Notification["channel"]; items: Notification[]; unread: number }>()
    notifications
      .filter((n) => match(n, filter))
      .forEach((n) => {
        const key = `${n.channel}:${n.to}`
        const c = map.get(key) ?? { key, to: n.to, toName: n.toName, channel: n.channel, items: [], unread: 0 }
        c.items.push(n)
        if (!n.read) c.unread++
        map.set(key, c)
      })
    return [...map.values()].filter((c) => `${c.toName} ${c.to}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => +new Date(b.items[0].at) - +new Date(a.items[0].at))
  }, [notifications, filter, q])

  const current = convos.find((c) => c.key === active) ?? (typeof window !== "undefined" && window.innerWidth >= 768 ? convos[0] : undefined)
  const avatarFor = (to: string) => staff.find((s) => s.phone === to)?.avatar

  const grouped = useMemo(() => {
    if (!current) return []
    const msgs = [...current.items].reverse()
    const out: { day: string; items: Notification[] }[] = []
    msgs.forEach((m) => {
      const d = fmtDate(m.at)
      const last = out[out.length - 1]
      if (last?.day === d) last.items.push(m)
      else out.push({ day: d, items: [m] })
    })
    return out
  }, [current])

  return (
    <div>
      <PageHeader title="WhatsApp Log" description="Every message the system sends — new leads to the business number, delivery jobs to staff, and ride alerts." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList className="no-scrollbar w-full justify-start overflow-x-auto sm:w-fit">
            {FILTERS.map((f) => (
              <TabsTrigger key={f.v} value={f.v}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Badge variant="outline" className="w-fit gap-1.5 border-[#25D366]/30 bg-[#25D366]/10 text-[#128C7E]">
          <WhatsAppGlyph className="size-3.5" /> WhatsApp Business API · demo mode
        </Badge>
      </div>

      <div className="grid h-[calc(100svh-15rem)] min-h-[480px] overflow-hidden rounded-xl border bg-card md:grid-cols-[320px_1fr]">
        {/* Conversations */}
        <div className={cn("flex min-h-0 flex-col border-r", current && active ? "hidden md:flex" : "flex")}>
          <div className="border-b bg-[#f0f2f5] p-3">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" className="h-9 rounded-lg border-0 bg-white pl-9" />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {convos.map((c) => {
              const last = c.items[0]
              const isBiz = c.toName === "OptoTech Business"
              return (
                <button key={c.key} onClick={() => setActive(c.key)} className={cn("flex w-full items-center gap-3 border-b px-3 py-3 text-left transition hover:bg-[#f5f6f6]", current?.key === c.key && "bg-[#f0f2f5]")}>
                  <Avatar className="size-11">
                    {avatarFor(c.to) ? <AvatarImage src={avatarFor(c.to)} /> : null}
                    <AvatarFallback className={cn("text-xs font-semibold text-white", c.channel === "email" ? "bg-brand" : isBiz ? "bg-navy" : "bg-[#128C7E]")}>
                      {c.channel === "email" ? <Mail className="size-4" /> : isBiz ? <Building2 className="size-4" /> : initials(c.toName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{c.toName}</span>
                      <span className={cn("shrink-0 text-[11px]", c.unread ? "font-semibold text-[#25D366]" : "text-muted-foreground")}>{fmtTime(last.at)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-muted-foreground">{last.title}</span>
                      {c.unread ? <span className="flex min-w-5 items-center justify-center rounded-full bg-[#25D366] px-1.5 text-[10px] leading-5 font-semibold text-white">{c.unread}</span> : null}
                    </div>
                  </div>
                </button>
              )
            })}
            {!convos.length ? <div className="p-8 text-center text-sm text-muted-foreground">No messages in this filter.</div> : null}
          </div>
        </div>

        {/* Chat */}
        <div className={cn("min-h-0 flex-col", current && active ? "flex" : "hidden md:flex")}>
          {current ? (
            <>
              <div className="flex items-center gap-3 border-b bg-[#f0f2f5] px-3 py-2.5">
                <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={() => setActive(null)} aria-label="Back">
                  <ArrowLeft />
                </Button>
                <Avatar className="size-10">
                  {avatarFor(current.to) ? <AvatarImage src={avatarFor(current.to)} /> : null}
                  <AvatarFallback className="bg-[#128C7E] text-xs font-semibold text-white">{initials(current.toName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="truncate font-medium">{current.toName}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {current.channel === "email" ? "Email" : "WhatsApp"} · {current.to}
                  </div>
                </div>
              </div>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#efeae2] bg-[radial-gradient(#d6cfc4_1px,transparent_1px)] [background-size:16px_16px] p-4 sm:px-10">
                <div className="mx-auto flex w-fit items-center gap-1.5 rounded-lg bg-[#fff8c5] px-3 py-1.5 text-center text-[11px] text-[#54656f] shadow-sm">
                  <Lock className="size-3" /> Messages are sent automatically by the OptoTech system
                </div>
                {grouped.map((g) => (
                  <div key={g.day} className="space-y-2">
                    <div className="mx-auto w-fit rounded-lg bg-white px-3 py-1 text-[11px] text-[#54656f] shadow-sm">{g.day}</div>
                    {g.items.map((m) => (
                      <WhatsAppBubble key={m.id} title={m.title} body={m.body} at={m.at} />
                    ))}
                  </div>
                ))}
              </div>
              <div className="border-t bg-[#f0f2f5] px-4 py-2.5 text-center text-xs text-muted-foreground">This is an outbound notification channel. Replies are handled in the WhatsApp Business app.</div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#f0f2f5] p-8 text-center">
              <WhatsAppGlyph className="size-14 text-[#25D366]" />
              <div className="font-display text-lg font-semibold">Select a chat</div>
              <p className="max-w-xs text-sm text-muted-foreground">See exactly what was sent to the business number and to each staff member.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
