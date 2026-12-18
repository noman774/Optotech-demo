import { Award, Eye, Factory, HeartHandshake, Lightbulb, Package, ShieldCheck, Target, Users } from "lucide-react"
import { Editable } from "@/components/common/editable"
import { CountUp, TiltCard } from "@/components/public/fx"
import { Container, Reveal, SectionHeader } from "@/components/public/section"
import { VideoHero } from "@/components/public/video-hero"
import { useContent } from "@/store/app-store"
import { Cta } from "./Home"

const JOURNEY = [
  { t: "Plant set up in Hattar SEZ", d: "A dedicated optical cable plant inside the Special Economic Zone, close to the motorway network." },
  { t: "ISO 9001:2015 certified", d: "Quality system covering every step from raw-material inspection to finished drum." },
  { t: "FTTH drop cable lines", d: "Bow-type and self-supporting drop lines added as Pakistan's FTTH roll-outs took off." },
  { t: "Turnkey field services", d: "Laying, jointing, termination and network characterisation teams launched." },
  { t: "Micro & air-blown cable", d: "High-density cable designs for the next generation of city networks." },
]

export default function About() {
  const c = useContent("about")
  const home = useContent("home")
  const values = [
    { icon: Award, t: c("values.v1"), d: c("values.v1d") },
    { icon: Lightbulb, t: c("values.v2"), d: c("values.v2d") },
    { icon: ShieldCheck, t: c("values.v3"), d: c("values.v3d") },
    { icon: Users, t: c("values.v4"), d: c("values.v4d") },
  ]
  return (
    <>
      <VideoHero page="about" />

      <Editable page="about" section="story" label="story">
        <section className="overflow-hidden bg-white py-20 sm:py-28">
          <Container className="grid items-center gap-14 lg:grid-cols-2">
            <div className="relative order-2 lg:order-1">
              <Reveal>
                <TiltCard>
                  <img src={c("story.image")} alt="" className="aspect-[4/5] w-[78%] rounded-[2rem] object-cover shadow-2xl" />
                </TiltCard>
              </Reveal>
              <Reveal delay={0.15} className="absolute right-0 bottom-[-8%] w-[52%]">
                <img src={c("story.image2")} alt="" className="aspect-square w-full rounded-[1.5rem] border-8 border-white object-cover shadow-2xl" />
              </Reveal>
              <Reveal delay={0.25} className="absolute top-8 right-4 hidden sm:block">
                <div className="rounded-2xl bg-navy p-5 text-white shadow-xl">
                  <CountUp value={home("stats.s2v")} className="font-display text-3xl font-semibold" />
                  <div className="text-xs text-white/65">{home("stats.s2l")}</div>
                </div>
              </Reveal>
            </div>
            <div className="order-1 lg:order-2">
              <SectionHeader eyebrow="Our story" title={c("story.title")} />
              <Reveal delay={0.1}>
                <p className="mt-6 text-lg text-slate-600">{c("story.body")}</p>
              </Reveal>
              <Reveal delay={0.15}>
                <p className="mt-4 text-slate-600">{c("story.body2")}</p>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="mt-8 grid grid-cols-3 gap-3">
                  {[
                    { i: Factory, l: "In-house manufacturing" },
                    { i: Package, l: "Cable + raw materials" },
                    { i: HeartHandshake, l: "Turnkey services" },
                  ].map(({ i: I, l }) => (
                    <div key={l} className="rounded-2xl border p-4 text-center">
                      <I className="mx-auto size-6 text-brand" />
                      <div className="mt-2 text-xs font-medium text-navy">{l}</div>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </Container>
        </section>
      </Editable>

      <Editable page="about" section="mission" label="mission & vision">
        <section className="bg-muted/40 py-20 sm:py-24">
          <Container className="grid gap-5 md:grid-cols-2">
            {[
              { icon: Target, label: "Mission", text: c("mission.mission"), dark: true },
              { icon: Eye, label: "Vision", text: c("mission.vision"), dark: false },
            ].map(({ icon: I, label, text, dark }, i) => (
              <Reveal key={label} delay={i * 0.1}>
                <div className={dark ? "bg-navy-radial h-full rounded-[2rem] p-8 text-white sm:p-10" : "h-full rounded-[2rem] border bg-white p-8 sm:p-10"}>
                  <span className={dark ? "flex size-12 items-center justify-center rounded-2xl bg-white/10" : "flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand"}>
                    <I className="size-6" />
                  </span>
                  <div className={dark ? "mt-6 text-xs font-semibold tracking-[0.2em] text-sky-300 uppercase" : "mt-6 text-xs font-semibold tracking-[0.2em] text-brand uppercase"}>{label}</div>
                  <p className={dark ? "mt-2 font-display text-2xl leading-snug font-medium sm:text-3xl" : "mt-2 font-display text-2xl leading-snug font-medium text-navy sm:text-3xl"}>{text}</p>
                </div>
              </Reveal>
            ))}
          </Container>
        </section>
      </Editable>

      <Editable page="about" section="values" label="values">
        <section className="bg-white py-20 sm:py-28">
          <Container>
            <SectionHeader eyebrow="What we stand for" title="Four values, every drum" align="center" />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {values.map(({ icon: I, t, d }, i) => (
                <Reveal key={t} delay={i * 0.08}>
                  <div className="group relative h-full overflow-hidden rounded-3xl border p-7 transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="absolute -top-8 -right-8 size-28 rounded-full bg-brand/5 transition group-hover:scale-150 group-hover:bg-brand/10" />
                    <I className="relative size-8 text-brand" />
                    <div className="relative mt-6 font-display text-2xl font-semibold text-navy">{t}</div>
                    <p className="relative mt-2 text-sm text-muted-foreground">{d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      </Editable>

      <section className="bg-navy py-20 text-white sm:py-28">
        <Container>
          <SectionHeader dark eyebrow="Our journey" title="Built step by step" />
          <div className="relative mt-14">
            <div className="absolute top-5 right-0 left-0 hidden h-px bg-gradient-to-r from-sky-400/60 via-white/20 to-signal/60 lg:block" />
            <div className="grid gap-8 lg:grid-cols-5">
              {JOURNEY.map((j, i) => (
                <Reveal key={j.t} delay={i * 0.1}>
                  <div className="relative">
                    <span className="relative z-10 flex size-10 items-center justify-center rounded-full border border-white/20 bg-navy font-display text-sm font-semibold">{String(i + 1).padStart(2, "0")}</span>
                    <div className="mt-5 font-display text-lg font-semibold">{j.t}</div>
                    <p className="mt-2 text-sm text-white/65">{j.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <Cta />
    </>
  )
}
