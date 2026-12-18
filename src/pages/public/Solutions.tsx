import { ArrowRight, Building2, Cable, Landmark, Network, RadioTower, Zap } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { Editable } from "@/components/common/editable"
import { ProductCard } from "@/components/public/product-card"
import { Container, Reveal, SectionHeader } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useApp, useContent } from "@/store/app-store"

const NODES = [
  { id: "olt", x: 70, y: 150, label: "Central office (OLT)", desc: "Rack ODFs, patch cords and 1U splitters terminate the feeder in the exchange.", codes: ["ODF-24-SC", "PC-SCA-SCA-3M", "PLC-1X16-RK"] },
  { id: "backbone", x: 250, y: 150, label: "Feeder / backbone", desc: "Loose-tube duct, direct-buried or ADSS cable carries high fibre counts across the city.", codes: ["GYTA-24F", "GYTA53-96F", "ADSS-24F-100"] },
  { id: "closure", x: 420, y: 150, label: "Joint closure", desc: "Dome and inline closures protect splices at branch points, manholes and poles.", codes: ["JC-D-144", "JC-H-96", "SPS-60"] },
  { id: "fat", x: 580, y: 90, label: "Distribution (FAT)", desc: "Pole-mounted FAT boxes with PLC splitters split one fibre to 8–32 homes.", codes: ["FAT-16-IP65", "PLC-1X8-SCA", "GYXTC8S-12F"] },
  { id: "drop", x: 730, y: 150, label: "Drop cable", desc: "Self-supporting bow-type drops run pole-to-home, gripped by drop clamps.", codes: ["GJYXCH-1F", "DWC-FTTH", "PCD-SC-50"] },
  { id: "home", x: 880, y: 150, label: "Subscriber home (ONT)", desc: "Indoor drop, ATB wall socket and a fast connector finish the install in minutes.", codes: ["ATB-1-SCA", "GJXH-1F", "FC-SCA-FAST"] },
]

const MARKETS = [
  { icon: RadioTower, t: "Telecom operators", d: "Backbone, metro and tower fibre for mobile operators." },
  { icon: Network, t: "ISPs & FTTH", d: "Complete GPON kits from feeder to subscriber socket." },
  { icon: Zap, t: "Power utilities", d: "ADSS and OPGW for grid SCADA and protection." },
  { icon: Building2, t: "Enterprise & data centres", d: "Indoor, MPO and campus cabling." },
  { icon: Landmark, t: "Government & Safe City", d: "Armoured networks for surveillance and e-government." },
]

export default function Solutions() {
  const c = useContent("solutions")
  const products = useApp((s) => s.products)
  const [active, setActive] = useState(NODES[3].id)
  const node = NODES.find((n) => n.id === active)!
  const nodeProducts = node.codes.map((code) => products.find((p) => p.code === code)).filter(Boolean) as typeof products

  return (
    <>
      <VideoHero page="solutions" />

      <Editable page="solutions" section="ftth" label="network diagram">
        <section className="bg-white py-20 sm:py-28">
          <Container>
            <SectionHeader eyebrow="FTTH & GPON" title={c("ftth.title")} subtitle={c("ftth.subtitle")} />
            <div className="mt-10 overflow-x-auto rounded-[2rem] border bg-gradient-to-b from-slate-50 to-white p-4 sm:p-8">
              <svg viewBox="0 0 950 260" className="min-w-[720px]">
                <defs>
                  <linearGradient id="link" x1="0" x2="1">
                    <stop offset="0" stopColor="#0B4DA2" />
                    <stop offset="1" stopColor="#E3262E" />
                  </linearGradient>
                </defs>
                <path d="M70 150 L250 150 L420 150 L580 90 L730 150 L880 150" fill="none" stroke="#dbe4f0" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M70 150 L250 150 L420 150 L580 90 L730 150 L880 150" fill="none" stroke="url(#link)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 12">
                  <animate attributeName="stroke-dashoffset" from="220" to="0" dur="3s" repeatCount="indefinite" />
                </path>
                <path d="M580 90 L640 210 M580 90 L520 210" stroke="#dbe4f0" strokeWidth={4} strokeDasharray="4 6" />
                {NODES.map((n, i) => (
                  <g key={n.id} onClick={() => setActive(n.id)} onMouseEnter={() => setActive(n.id)} className="cursor-pointer">
                    <circle cx={n.x} cy={n.y} r={active === n.id ? 34 : 28} fill={active === n.id ? "#E3262E" : "#0f1c3d"} className="transition-all duration-300" />
                    {active === n.id ? (
                      <circle cx={n.x} cy={n.y} r={34} fill="none" stroke="#E3262E" strokeWidth={2}>
                        <animate attributeName="r" from="34" to="52" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.7" to="0" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                    ) : null}
                    <text x={n.x} y={n.y + 6} textAnchor="middle" fill="#fff" fontSize={18} fontWeight={700} className="font-display">
                      {i + 1}
                    </text>
                    <text x={n.x} y={n.y + (n.y < 120 ? -48 : 62)} textAnchor="middle" fill={active === n.id ? "#E3262E" : "#0f1c3d"} fontSize={14} fontWeight={600}>
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
              {NODES.map((n, i) => (
                <button key={n.id} onClick={() => setActive(n.id)} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium", active === n.id ? "border-signal bg-signal text-white" : "")}>
                  {i + 1}. {n.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={node.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
                <div className="rounded-3xl bg-navy p-7 text-white">
                  <div className="text-xs font-semibold tracking-wider text-sky-300 uppercase">Stage {NODES.indexOf(node) + 1}</div>
                  <div className="mt-2 font-display text-2xl font-semibold">{node.label}</div>
                  <p className="mt-3 text-white/70">{node.desc}</p>
                  <Button asChild className="mt-6 rounded-full bg-white text-navy hover:bg-white/90">
                    <Link to="/quote">
                      Quote this stage <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {nodeProducts.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} compact />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </Container>
        </section>
      </Editable>

      <section className="bg-muted/40 py-20 sm:py-28">
        <Container>
          <SectionHeader eyebrow="Markets" title="Who we build for" />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {MARKETS.map(({ icon: I, t, d }, i) => (
              <Reveal key={t} delay={i * 0.06}>
                <Link to="/projects" className="group flex h-full flex-col rounded-3xl border bg-white p-6 transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl">
                  <span className="font-display text-sm text-muted-foreground">0{i + 1}</span>
                  <I className="mt-6 size-8 text-brand transition group-hover:scale-110" />
                  <div className="mt-4 font-display text-lg font-semibold text-navy">{t}</div>
                  <p className="mt-1 flex-1 text-sm text-muted-foreground">{d}</p>
                  <ArrowRight className="mt-4 size-4 text-brand opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Editable page="solutions" section="services" label="services">
        <section className="bg-white py-20 sm:py-28">
          <Container className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <SectionHeader eyebrow="Field services" title="Our crews finish the job" />
              <div className="mt-8 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Reveal key={i} delay={i * 0.06}>
                    <div className="flex gap-4 rounded-2xl border p-5 transition hover:border-brand/30 hover:bg-brand/[0.02]">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
                        <Cable className="size-5" />
                      </span>
                      <div>
                        <div className="font-semibold text-navy">{c(`services.s${i}`)}</div>
                        <p className="mt-1 text-sm text-muted-foreground">{c(`services.s${i}d`)}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal>
              <img src={c("services.image")} alt="" className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-2xl" />
            </Reveal>
          </Container>
        </section>
      </Editable>
    </>
  )
}
