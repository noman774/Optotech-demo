import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { useEffect, useMemo, useRef } from "react"
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet"
import type { LatLng } from "@/lib/geo"
import { cn } from "@/lib/utils"

export type MarkerKind = "pickup" | "drop" | "vehicle" | "me" | "base" | "project"

export interface MapMarker {
  id: string
  pos: LatLng
  kind: MarkerKind
  label?: string
  heading?: number
  photo?: string
  onClick?: () => void
}

export interface MapRoute {
  id: string
  coords: LatLng[]
  color?: string
  dashed?: boolean
  weight?: number
  opacity?: number
}

const pin = (bg: string, inner: string) =>
  `<div style="position:relative;width:34px;height:42px;transform:translate(-17px,-40px)">
     <svg width="34" height="42" viewBox="0 0 34 42"><path d="M17 41s14-12.6 14-24A14 14 0 0 0 3 17c0 11.4 14 24 14 24z" fill="${bg}" stroke="#fff" stroke-width="2.5"/></svg>
     <div style="position:absolute;top:7px;left:0;width:34px;text-align:center;color:#fff;font:700 12px/20px 'Space Grotesk Variable',sans-serif">${inner}</div>
   </div>`

function iconFor(m: MapMarker) {
  let html = ""
  if (m.kind === "pickup") html = pin("#0B4DA2", "A")
  else if (m.kind === "drop") html = pin("#E3262E", "B")
  else if (m.kind === "project") html = pin("#E3262E", "●")
  else if (m.kind === "base") html = `<div style="transform:translate(-9px,-9px);width:18px;height:18px;border-radius:6px;background:#0f1c3d;border:3px solid #fff;box-shadow:0 2px 8px #0004"></div>`
  else if (m.kind === "me")
    html = `<div style="transform:translate(-11px,-11px);position:relative;width:22px;height:22px">
      <span class="animate-pulse-ring" style="position:absolute;inset:0;border-radius:9999px;background:#1E6FD9"></span>
      <span style="position:absolute;inset:3px;border-radius:9999px;background:#1E6FD9;border:3px solid #fff;box-shadow:0 2px 8px #0005"></span></div>`
  else
    html = `<div style="transform:translate(-22px,-22px);position:relative;width:44px;height:44px">
      <span class="animate-pulse-ring" style="position:absolute;inset:4px;border-radius:9999px;background:#E3262E;opacity:.5"></span>
      <div style="position:absolute;inset:4px;border-radius:9999px;background:#E3262E;border:3px solid #fff;box-shadow:0 4px 14px #0006;display:flex;align-items:center;justify-content:center;overflow:hidden">
        ${m.photo ? `<img src="${m.photo}" style="width:100%;height:100%;object-fit:cover"/>` : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`}
      </div></div>`
  return L.divIcon({ html, className: "", iconSize: [0, 0] })
}

function FitBounds({ points, fitKey, padding = 48 }: { points: LatLng[]; fitKey: string; padding?: number }) {
  const map = useMap()
  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) map.setView(points[0], 13, { animate: true })
    else map.fitBounds(L.latLngBounds(points), { padding: [padding, padding], animate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey])
  return null
}

function Follow({ pos }: { pos?: LatLng }) {
  const map = useMap()
  useEffect(() => {
    if (pos) map.panTo(pos, { animate: true, duration: 0.8 })
  }, [pos, map])
  return null
}

function ClickHandler({ onClick }: { onClick?: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onClick?.([e.latlng.lat, e.latlng.lng]) })
  return null
}

function InvalidateOnResize() {
  const map = useMap()
  const ref = useRef<ResizeObserver | null>(null)
  useEffect(() => {
    ref.current = new ResizeObserver(() => map.invalidateSize())
    ref.current.observe(map.getContainer())
    return () => ref.current?.disconnect()
  }, [map])
  return null
}

export function MapView({
  markers = [],
  routes = [],
  fit = [],
  fitKey,
  follow,
  onMapClick,
  className,
  center = [31.5, 73.0],
  zoom = 6,
  scrollWheelZoom = true,
  showNote = true,
}: {
  markers?: MapMarker[]
  routes?: MapRoute[]
  fit?: LatLng[]
  fitKey?: string
  follow?: LatLng
  onMapClick?: (p: LatLng) => void
  className?: string
  center?: LatLng
  zoom?: number
  scrollWheelZoom?: boolean
  showNote?: boolean
}) {
  const fk = useMemo(() => fitKey ?? fit.map((p) => p.join(",")).join("|"), [fitKey, fit])
  return (
    <div className={cn("relative overflow-hidden rounded-xl border bg-muted", className)}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={scrollWheelZoom} className="h-full w-full" zoomControl attributionControl>
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}" maxZoom={19} attribution="Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors" />
        {routes.map((r) => (
          <Polyline key={r.id + "-casing"} positions={r.coords} pathOptions={{ color: "#ffffff", weight: (r.weight ?? 6) + 4, opacity: r.dashed ? 0 : 0.9 }} />
        ))}
        {routes.map((r) => (
          <Polyline key={r.id} positions={r.coords} pathOptions={{ color: r.color ?? "#1E6FD9", weight: r.weight ?? 6, opacity: r.opacity ?? 1, dashArray: r.dashed ? "2 10" : undefined, lineCap: "round" }} />
        ))}
        {markers.map((m) => (
          <Marker key={m.id} position={m.pos} icon={iconFor(m)} eventHandlers={m.onClick ? { click: m.onClick } : undefined} zIndexOffset={m.kind === "vehicle" ? 1000 : 0}>
            {m.label ? (
              <Tooltip direction="top" offset={[0, m.kind === "pickup" || m.kind === "drop" ? -42 : -20]} opacity={1}>
                <span className="text-xs font-medium">{m.label}</span>
              </Tooltip>
            ) : null}
          </Marker>
        ))}
        {fit.length ? <FitBounds points={fit} fitKey={fk} /> : null}
        {follow ? <Follow pos={follow} /> : null}
        <ClickHandler onClick={onMapClick} />
        <InvalidateOnResize />
      </MapContainer>
      {showNote ? (
        <div className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 max-sm:hidden rounded bg-white/85 px-1.5 py-0.5 text-[10px] text-slate-600 shadow-sm">
          Demo map · production uses Google Maps
        </div>
      ) : null}
    </div>
  )
}
