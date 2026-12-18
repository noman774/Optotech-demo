import { motion } from "motion/react"
import { cn } from "@/lib/utils"

export function SectionHeader({ eyebrow, title, subtitle, align = "left", dark, className, children }: { eyebrow?: string; title: string; subtitle?: string; align?: "left" | "center"; dark?: boolean; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", align === "center" && "items-center text-center md:flex-col md:items-center", className)}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <Reveal>
            <div className={cn("mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase", dark ? "text-sky-300" : "text-brand")}>
              <span className="h-px w-6 bg-signal" />
              {eyebrow}
            </div>
          </Reveal>
        ) : null}
        <Reveal delay={0.05}>
          <h2 className={cn("font-display text-3xl font-semibold text-balance sm:text-4xl lg:text-5xl", dark ? "text-white" : "text-navy")}>{title}</h2>
        </Reveal>
        {subtitle ? (
          <Reveal delay={0.1}>
            <p className={cn("mt-4 text-base sm:text-lg", dark ? "text-white/70" : "text-muted-foreground")}>{subtitle}</p>
          </Reveal>
        ) : null}
      </div>
      {children}
    </div>
  )
}

export function Reveal({ children, delay = 0, className, y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }} className={className}>
      {children}
    </motion.div>
  )
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)}>{children}</div>
}
