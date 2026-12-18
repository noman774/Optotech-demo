import { formatDistanceToNowStrict, format } from "date-fns"

export const timeAgo = (iso: string) => formatDistanceToNowStrict(new Date(iso), { addSuffix: true })
export const fmtDate = (iso: string) => format(new Date(iso), "d MMM yyyy")
export const fmtDateTime = (iso: string) => format(new Date(iso), "d MMM yyyy, h:mm a")
export const fmtTime = (iso: string) => format(new Date(iso), "h:mm a")
export const initials = (name: string) => name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
export const waLink = (phone: string, text?: string) => `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`
export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`
