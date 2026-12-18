import { CheckCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { fmtTime } from "@/lib/format"
import type { QuoteStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

export const QUOTE_STATUS: Record<QuoteStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-signal/10 text-signal border-signal/20" },
  contacted: { label: "Contacted", className: "bg-sky-500/10 text-sky-700 border-sky-500/20" },
  quoted: { label: "Quoted", className: "bg-amber-500/10 text-amber-700 border-amber-500/20" },
  won: { label: "Won", className: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" },
  lost: { label: "Lost", className: "bg-slate-500/10 text-slate-600 border-slate-500/20" },
}

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  const s = QUOTE_STATUS[status]
  return (
    <Badge variant="outline" className={cn("font-medium", s.className)}>
      {s.label}
    </Badge>
  )
}

/** WhatsApp-style chat bubble used to preview messages sent through the WhatsApp Business API. */
export function WhatsAppBubble({ title, body, at, className, outgoing = true }: { title?: string; body: string; at: string; className?: string; outgoing?: boolean }) {
  return (
    <div className={cn("relative max-w-[85%] rounded-lg px-3 py-2 text-[13px] leading-relaxed text-[#111b21] shadow-sm", outgoing ? "ml-auto rounded-tr-none bg-[#d9fdd3]" : "rounded-tl-none bg-white", className)}>
      {title ? <div className="mb-0.5 font-semibold text-[#075e54]">{title}</div> : null}
      <div className="whitespace-pre-line break-words">{body}</div>
      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
        {fmtTime(at)}
        {outgoing ? <CheckCheck className="size-3.5 text-[#53bdeb]" /> : null}
      </div>
    </div>
  )
}

export function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.43 9.43 0 1 1 7.99 4.42zm8.03-17.45A11.32 11.32 0 0 0 12.05.72C5.8.72.7 5.8.7 12.06c0 2 .52 3.95 1.52 5.67L.6 23.6l6.01-1.58a11.33 11.33 0 0 0 5.43 1.38h.01c6.25 0 11.34-5.09 11.35-11.34 0-3.03-1.18-5.88-3.32-8.02z" />
    </svg>
  )
}

/** Small helper: a labelled read-only row. */
export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  )
}

export const PK_PHONE = /^(\+92\s?3\d{2}\s?\d{7}|03\d{2}[\s-]?\d{7}|\+92\s?3\d{2}\s?\d{3}\s?\d{4})$/

export function normalizePkPhone(v: string) {
  const d = v.replace(/\D/g, "")
  const local = d.startsWith("92") ? d.slice(2) : d.startsWith("0") ? d.slice(1) : d
  return `+92 ${local.slice(0, 3)} ${local.slice(3)}`
}
