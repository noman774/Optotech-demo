import { CheckCheck } from "lucide-react"
import { PLATFORM_META } from "@/components/common/brand-icons"
import type { DeliveryStatus, Platform, StaffStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

export const PLATFORMS: { id: Platform; name: string; color: string }[] = (Object.keys(PLATFORM_META) as Platform[]).map((id) => ({ id, name: PLATFORM_META[id].label, color: PLATFORM_META[id].color }))

export const platformMeta = (p: Platform) => PLATFORMS.find((x) => x.id === p)!

/** Brand glyph for a platform (from the shared brand-icons file). */
export function PlatformIcon({ platform, className }: { platform: Platform; className?: string }) {
  const { Icon } = PLATFORM_META[platform]
  return <Icon className={cn("size-4", className)} />
}

export function PlatformBadge({ platform, className }: { platform: Platform; className?: string }) {
  const m = platformMeta(platform)
  return (
    <span className={cn("inline-flex size-7 items-center justify-center rounded-full text-white", className)} style={{ background: m.color }}>
      <PlatformIcon platform={platform} className="size-3.5" />
    </span>
  )
}

const DELIVERY_STATUS: Record<DeliveryStatus, { label: string; cls: string; dot: string }> = {
  scheduled: { label: "Scheduled", cls: "bg-brand/10 text-brand", dot: "bg-brand" },
  in_progress: { label: "In progress", cls: "bg-signal/10 text-signal", dot: "bg-signal animate-pulse" },
  completed: { label: "Completed", cls: "bg-emerald-500/10 text-emerald-700", dot: "bg-emerald-500" },
  cancelled: { label: "Cancelled", cls: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
}

export function DeliveryStatusBadge({ status, className }: { status: DeliveryStatus; className?: string }) {
  const s = DELIVERY_STATUS[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", s.cls, className)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  )
}

const STAFF_STATUS: Record<StaffStatus, { label: string; cls: string; dot: string }> = {
  available: { label: "Available", cls: "bg-emerald-500/10 text-emerald-700", dot: "bg-emerald-500" },
  on_delivery: { label: "On delivery", cls: "bg-signal/10 text-signal", dot: "bg-signal animate-pulse" },
  off_duty: { label: "Off duty", cls: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
}
export const staffStatusLabel = (s: StaffStatus) => STAFF_STATUS[s].label

export function StaffStatusBadge({ status, className }: { status: StaffStatus; className?: string }) {
  const s = STAFF_STATUS[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", s.cls, className)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  )
}

/** WhatsApp-style chat bubble used to preview automated messages. */
export function WhatsAppBubble({ to, body, time, className }: { to: string; body: string; time?: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border shadow-sm", className)}>
      <div className="flex items-center gap-2.5 bg-[#075E54] px-3 py-2 text-white">
        <span className="flex size-8 items-center justify-center rounded-full bg-white/20 text-xs font-bold">{to.slice(0, 1)}</span>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{to}</div>
          <div className="text-[10px] text-white/70">via WhatsApp Business API</div>
        </div>
      </div>
      <div className="bg-[#ECE5DD] p-3" style={{ backgroundImage: "radial-gradient(#0000000a 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
        <div className="ml-auto max-w-[92%] rounded-lg rounded-tr-none bg-[#DCF8C6] px-3 py-2 text-[13px] leading-relaxed whitespace-pre-line text-slate-800 shadow-sm">
          {body}
          <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
            {time ?? "now"} <CheckCheck className="size-3.5 text-sky-500" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, children, className }: { icon: React.ComponentType<{ className?: string }>; title: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 px-6 py-14 text-center", className)}>
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-brand/10 text-brand">
        <Icon className="size-6" />
      </span>
      <div className="font-display text-lg font-semibold text-navy">{title}</div>
      {children ? <div className="mt-1 max-w-md text-sm text-muted-foreground">{children}</div> : null}
    </div>
  )
}
