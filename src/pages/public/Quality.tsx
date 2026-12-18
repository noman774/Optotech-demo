import { Activity, BadgeCheck, Droplets, Gauge, Microscope, Ruler, Snowflake, Sun, Waves, Weight } from "lucide-react"
import { Editable } from "@/components/common/editable"
import { Container, Reveal, SectionHeader } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { useContent } from "@/store/app-store"
import { Cta } from "./Home"

const TESTS = [
  { icon: Activity, t: "OTDR attenuation", d: "Every fibre on every drum at 1310 & 1550 nm." },
  { icon: Weight, t: "Tensile load", d: "IEC 60794-1-21 E1 — strain measured under load." },
  { icon: Gauge, t: "Crush resistance", d: "Plate crush to rated N/100 mm with no added loss." },
  { icon: Ruler, t: "Bend & torsion", d: "Repeated bending and twist cycles." },
  { icon: Snowflake, t: "Temperature cycling", d: "-40 °C to +70 °C, loss change monitored." },
  { icon: Droplets, t: "Water penetration", d: "1 m water head for 24 h, zero leakage." },
  { icon: Sun, t: "UV & weathering", d: "Sheath ageing for long outdoor life." },
  { icon: Waves, t: "Impact & kink", d: "Drop-weight impact and kink tests." },
]

export default function Quality() {
  const c = useContent("quality")
  return (
    <>
      <VideoHero page="quality" />
      <Editable page="quality" section="facility" label="facility">
        <section className="bg-white py-20 sm:py-28">
          <Container>
            <SectionHeader eyebrow="Facility" title={c("facility.title")} subtitle={c("facility.body")} />
            <div className="mt-12 grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] md:grid-cols-4">
              <Reveal className="col-span-2 row-span-2 overflow-hidden rounded-3xl">
                <img src={c("facility.i1")} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
              </Reveal>
              <Reveal delay={0.05} className="col-span-2 overflow-hidden rounded-3xl md:col-span-1">
                <img src={c("facility.i2")} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
              </Reveal>
              <Reveal delay={0.1} className="overflow-hidden rounded-3xl bg-navy p-6 text-white">
                <BadgeCheck className="size-8 text-sky-300" />
                <div className="mt-4 font-display text-2xl font-semibold">ISO 9001:2015</div>
                <div className="text-sm text-white/65">Certified QMS</div>
              </Reveal>
              <Reveal delay={0.15} className="overflow-hidden rounded-3xl">
                <img src={c("facility.i3")} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
              </Reveal>
              <Reveal delay={0.2} className="overflow-hidden rounded-3xl">
                <img src={c("facility.i4")} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
              </Reveal>
            </div>
          </Container>
        </section>
      </Editable>

      <Editable page="quality" section="tests" label="tests">
        <section className="bg-navy-radial py-20 text-white sm:py-28">
          <Container>
            <SectionHeader dark eyebrow="Laboratory" title={c("tests.title")} subtitle={c("tests.subtitle")} />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TESTS.map(({ icon: I, t, d }, i) => (
                <Reveal key={t} delay={i * 0.05}>
                  <div className="group h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-sky-300/40 hover:bg-white/[0.08]">
                    <I className="size-7 text-sky-300 transition group-hover:scale-110" />
                    <div className="mt-5 font-display text-lg font-semibold">{t}</div>
                    <p className="mt-1 text-sm text-white/65">{d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      </Editable>

      <section className="bg-white py-20 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader eyebrow="Traceability" title="Every metre has a history" subtitle="Scan the drum label and see which fibre batch, which line and which operator made it — plus its OTDR report." />
          </div>
          <Reveal>
            <div className="rounded-[2rem] border bg-muted/40 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">Drum label</div>
                  <div className="font-display text-xl font-semibold text-navy">OT-ADSS-24F · #D-48213</div>
                </div>
                <Microscope className="size-8 text-brand" />
              </div>
              <ol className="mt-6 space-y-4">
                {["Fibre batch received & inspected", "Colouring line 2 — operator #114", "SZ stranding & sheathing line A", "OTDR: 0.21 dB/km @1550 nm — PASS", "Drum sealed & dispatched"].map((s, i) => (
                  <li key={s} className="flex items-center gap-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
                    <span className="text-sm text-navy">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </Container>
      </section>
      <Cta />
    </>
  )
}
