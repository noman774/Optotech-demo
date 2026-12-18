import { ArrowRight, Globe, LayoutDashboard, RotateCcw, Smartphone } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Logo } from "@/components/brand/logo"
import { FiberLines } from "@/components/public/fx"
import { Button } from "@/components/ui/button"
import { useApp } from "@/store/app-store"

const ROLES = [
  {
    icon: Globe,
    title: "Public website",
    to: "/",
    desc: "Video heroes, interactive cable anatomy, 50-product catalogue and the multi-product quote cart that sends leads to WhatsApp.",
    creds: "No login needed",
    tour: ["Home → hover the cable layers", "Products → filter, add 3 items", "Quote → details → send", "See the WhatsApp preview"],
  },
  {
    icon: LayoutDashboard,
    title: "Admin dashboard",
    to: "/admin/login",
    desc: "Edit every text, image and video, manage products, clients, quote requests, posts, staff, deliveries and live tracking.",
    creds: "Phone 0300 0000000 · OTP 123456",
    tour: ["Quote Requests → open the new RFQ", "Deliveries → New delivery", "Live Tracking → watch DLV-305", "Website Content → edit the hero"],
  },
  {
    icon: Smartphone,
    title: "Delivery staff app",
    to: "/staff/login",
    desc: "Mobile app for drivers: next pickups, route map, navigate in Google Maps, start ride, live location and proof of delivery.",
    creds: "Asif Mehmood · 0301 2223344 · OTP 123456",
    tour: ["Open DLV-306", "Start ride", "Watch admin get notified", "Complete delivery"],
  },
]

export default function DemoHub() {
  const resetDemo = useApp((s) => s.resetDemo)
  return (
    <div className="bg-navy-radial relative min-h-svh overflow-hidden text-white">
      <div className="bg-grid absolute inset-0 opacity-40" />
      <FiberLines className="absolute inset-x-0 top-24 h-72 w-full opacity-70" />
      <div className="relative mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex items-center justify-between">
          <Logo variant="white" className="h-9 sm:h-10" />
          <span className="glass rounded-full px-3 py-1 text-xs">Interactive demo · static data</span>
        </div>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-16 max-w-3xl font-display text-4xl font-semibold sm:text-6xl">
          One platform. <span className="text-gradient-brand">Three experiences.</span>
        </motion.h1>
        <p className="mt-4 max-w-2xl text-lg text-white/70">Open each role in its own browser tab — they share the same data live. A quote sent on the website appears instantly in the dashboard; a ride started in the staff app moves on the admin map.</p>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {ROLES.map((r, i) => (
            <motion.div key={r.title} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }} className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-navy">
                <r.icon className="size-6" />
              </span>
              <div className="mt-5 font-display text-2xl font-semibold">{r.title}</div>
              <p className="mt-2 text-sm text-white/70">{r.desc}</p>
              <div className="mt-5 rounded-xl bg-black/20 px-3 py-2 font-mono text-xs text-sky-200">{r.creds}</div>
              <ol className="mt-5 flex-1 space-y-2 text-sm text-white/75">
                {r.tour.map((t, k) => (
                  <li key={t} className="flex gap-2">
                    <span className="text-signal">{k + 1}.</span> {t}
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex gap-2">
                <Button asChild className="flex-1 rounded-full bg-white text-navy hover:bg-white/90">
                  <Link to={r.to}>
                    Open <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  <a href={r.to} target="_blank" rel="noreferrer">
                    New tab
                  </a>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row sm:items-center">
          <span>Maps, WhatsApp and social posting are simulated in this demo; production connects Google Maps, WhatsApp Cloud API and Meta / LinkedIn / YouTube APIs.</span>
          <Button
            variant="ghost"
            className="text-white/70 hover:bg-white/10 hover:text-white"
            onClick={() => {
              resetDemo()
              toast.success("Demo data reset")
            }}
          >
            <RotateCcw className="size-4" /> Reset demo data
          </Button>
        </div>
      </div>
    </div>
  )
}
