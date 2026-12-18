import { motion, useScroll, useTransform } from "motion/react"
import { useRef, useState } from "react"
import { Editable } from "@/components/common/editable"
import { useContent } from "@/store/app-store"
import { cn } from "@/lib/utils"

/** Page hero with a muted looping background video, managed from the dashboard. */
export function VideoHero({
  page,
  children,
  size = "page",
  align = "left",
  className,
}: {
  page: string
  children?: React.ReactNode
  size?: "home" | "page"
  align?: "left" | "center"
  className?: string
}) {
  const c = useContent(page)
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "25%"])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const [videoOk, setVideoOk] = useState(true)
  const video = c("hero.video")
  const poster = c("hero.poster")
  const words = c("hero.title").split(" ")

  return (
    <Editable page={page} section="hero" label="hero">
      <section ref={ref} className={cn("relative isolate overflow-hidden bg-navy text-white", size === "home" ? "min-h-[100svh]" : "min-h-[62svh] md:min-h-[68svh]", className)}>
        <motion.div style={{ y }} className="absolute inset-0 -z-10">
          {video && videoOk ? (
            <video key={video} className="h-full w-full scale-105 object-cover" src={video} poster={poster} autoPlay muted loop playsInline onError={() => setVideoOk(false)} />
          ) : (
            <img src={poster} alt="" className="h-full w-full scale-105 object-cover" />
          )}
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/70 via-navy/55 to-navy" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/85 via-navy/35 to-transparent" />
        <div className="bg-grid absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />

        <motion.div style={{ opacity: fade }} className={cn("mx-auto flex max-w-7xl flex-col px-5 sm:px-8", size === "home" ? "min-h-[100svh] justify-center pt-28 pb-36" : "min-h-[62svh] justify-end pt-32 pb-16 md:min-h-[68svh] md:pb-20", align === "center" && "items-center text-center")}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="glass mb-5 inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-white/90 uppercase">
            <span className="relative flex size-2">
              <span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-signal" />
              <span className="relative inline-flex size-2 rounded-full bg-signal" />
            </span>
            {c("hero.eyebrow")}
          </motion.div>
          <h1 className={cn("font-display font-semibold text-balance", size === "home" ? "max-w-4xl text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[5.2rem]" : "max-w-3xl text-4xl leading-[1.05] sm:text-5xl lg:text-6xl")}>
            {words.map((w, i) => (
              <motion.span key={i + w} initial={{ opacity: 0, y: "0.6em", filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 0.15 + i * 0.06, duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }} className={cn("inline-block pr-[0.25em]", i >= words.length - 2 && "text-gradient-brand")}>
                {w}
              </motion.span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }} className={cn("mt-5 max-w-2xl text-base text-white/75 sm:text-lg", align === "center" && "mx-auto")}>
            {c("hero.subtitle")}
          </motion.p>
          {children ? (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.7 }} className="mt-8">
              {children}
            </motion.div>
          ) : null}
        </motion.div>
      </section>
    </Editable>
  )
}
