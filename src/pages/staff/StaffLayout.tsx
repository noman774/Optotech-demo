import { History, Home, Radio, TriangleAlert, User } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useMemo, useState } from "react"
import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom"
import { LogoMark } from "@/components/brand/logo"
import { StaffContext } from "@/components/staff/staff-context"
import type { LatLng } from "@/lib/geo"
import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

export default function StaffLayout() {
  const session = useApp((s) => s.staffSession)
  const staff = useApp((s) => s.staff.find((x) => x.id === s.staffSession?.staffId))
  const deliveries = useApp((s) => s.deliveries)
  const location = useLocation()
  const [gps, setGps] = useState<LatLng | null>(null)

  useEffect(() => {
    if (!("geolocation" in navigator)) return
    navigator.geolocation.getCurrentPosition(
      (p) => setGps([p.coords.latitude, p.coords.longitude]),
      () => setGps(null),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    )
  }, [])

  const activeRide = useMemo(() => deliveries.find((d) => d.staffId === staff?.id && d.status === "in_progress"), [deliveries, staff?.id])

  if (!session || !staff) return <Navigate to="/staff/login" replace />

  // Real GPS is used only when it is in Pakistan; otherwise (e.g. demoing abroad) fall back to the staff base.
  const gpsUsable = gps && gps[0] > 23 && gps[0] < 37.5 && gps[1] > 60 && gps[1] < 78
  const myLocation: LatLng = gpsUsable ? gps! : [staff.base.lat, staff.base.lng]
  const locationSource = gpsUsable ? "gps" : "approximate"

  const tabs = [
    { to: "/staff", label: "Home", icon: Home, end: true },
    { to: "/staff/history", label: "History", icon: History },
    { to: "/staff/profile", label: "Profile", icon: User },
  ]

  return (
    <StaffContext.Provider value={{ staff, myLocation, locationSource, activeRide }}>
      <div className="bg-navy-radial min-h-[100svh] sm:flex sm:items-start sm:justify-center sm:gap-10 sm:p-6 lg:items-center">
        <div className="hidden max-w-xs text-white lg:block">
          <LogoMark className="h-12 rounded-xl bg-white p-1.5" />
          <h2 className="mt-6 font-display text-3xl font-semibold">Staff app preview</h2>
          <p className="mt-3 text-sm text-white/70">Works on any phone browser — no install. Open it on your phone, or open the admin dashboard in another tab to watch rides move live.</p>
        </div>
        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[440px] flex-col bg-muted/40 sm:h-[880px] sm:min-h-0 sm:overflow-hidden sm:rounded-[2.2rem] sm:bg-background sm:shadow-2xl sm:ring-8 sm:ring-black/40">
          <div className="pointer-events-none absolute top-2 left-1/2 z-50 hidden h-6 w-28 -translate-x-1/2 rounded-full bg-black sm:block" />
          {/* top bar */}
          <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md sm:pt-6">
            <div className="flex items-center gap-3 px-4 py-3">
              <LogoMark className="h-7" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-navy">{staff.name}</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={cn("size-2 rounded-full", staff.status === "off_duty" ? "bg-slate-300" : "bg-emerald-500")} />
                  {staff.status === "off_duty" ? "Off duty" : staff.status === "on_delivery" ? "On delivery" : "Online"} · {staff.vehicleNo}
                </div>
              </div>
              <NavLink to="/staff/profile">
                {staff.avatar ? <img src={staff.avatar} alt="" className="size-9 rounded-full object-cover ring-2 ring-brand/20" /> : <span className="flex size-9 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{initials(staff.name)}</span>}
              </NavLink>
            </div>
            <div className={cn("flex items-center gap-2 px-4 py-1.5 text-xs font-medium", activeRide ? "bg-emerald-600 text-white" : "bg-amber-50 text-amber-800")}>
              {activeRide ? (
                <>
                  <span className="relative flex size-2.5"><span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-white" /><span className="relative inline-flex size-2.5 rounded-full bg-white" /></span>
                  <Radio className="size-3.5" /> Live location ON — keep this app open ({activeRide.id})
                </>
              ) : (
                <>
                  <TriangleAlert className="size-3.5 shrink-0" /> Keep this app open during rides so admin can track you
                  {locationSource === "approximate" ? <span className="ml-auto shrink-0 opacity-70">GPS: approx.</span> : null}
                </>
              )}
            </div>
          </header>

          <main className="flex-1 pb-24 sm:overflow-y-auto sm:no-scrollbar">
            <AnimatePresence mode="wait">
              <motion.div key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>

          <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[440px] border-t bg-background/95 backdrop-blur-md sm:absolute">
            <div className="grid grid-cols-3">
              {tabs.map((t) => (
                <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => cn("relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition", isActive ? "text-brand" : "text-muted-foreground")}>
                  {({ isActive }) => (
                    <>
                      {isActive ? <motion.span layoutId="staff-tab" className="absolute top-0 h-0.5 w-10 rounded-full bg-brand" /> : null}
                      <t.icon className="size-5" strokeWidth={isActive ? 2.4 : 1.8} />
                      {t.label}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </StaffContext.Provider>
  )
}
