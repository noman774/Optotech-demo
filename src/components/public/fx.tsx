import { animate, motion, useInView, useMotionValue, useSpring, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/** Counts up to the numeric part of a label like "12,000" or "350+". */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-40px" })
  const match = value.match(/^([^\d]*)([\d,.]+)(.*)$/)
  const [display, setDisplay] = useState(match ? match[1] + "0" + match[3] : value)
  useEffect(() => {
    if (!inView || !match) return
    const target = Number(match[2].replace(/,/g, ""))
    const decimals = match[2].includes(".") ? match[2].split(".")[1].length : 0
    const controls = animate(0, target, {
      duration: 1.8,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => setDisplay(match[1] + v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + match[3]),
    })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value])
  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  )
}

/** Card that tilts slightly toward the pointer. */
export function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 200, damping: 20 })
  return (
    <motion.div
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left) / r.width - 0.5)
        y.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  )
}

/** Animated light pulses travelling along fibre-like lines (decorative SVG). */
export function FiberLines({ className }: { className?: string }) {
  const paths = [
    "M-20 120 C 200 60, 380 200, 620 110 S 980 40, 1240 140",
    "M-20 200 C 240 160, 420 260, 680 180 S 1000 120, 1240 220",
    "M-20 280 C 180 300, 460 220, 720 270 S 1040 330, 1240 260",
  ]
  return (
    <svg viewBox="0 0 1220 360" preserveAspectRatio="none" className={cn("pointer-events-none", className)} aria-hidden>
      <defs>
        <linearGradient id="fl-g" x1="0" x2="1">
          <stop offset="0" stopColor="#5AB0FF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#9BE7FF" stopOpacity="1" />
          <stop offset="1" stopColor="#FF4D57" stopOpacity="0" />
        </linearGradient>
      </defs>
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} stroke="white" strokeOpacity={0.07} strokeWidth={1.2} fill="none" />
          <path d={d} stroke="url(#fl-g)" strokeWidth={2} fill="none" strokeLinecap="round" strokeDasharray="120 1400" style={{ animation: `fl-dash ${6 + i * 1.7}s linear ${i * 1.3}s infinite` }} />
        </g>
      ))}
      <style>{`@keyframes fl-dash { from { stroke-dashoffset: 1520 } to { stroke-dashoffset: 0 } }`}</style>
    </svg>
  )
}

export function Marquee({ children, className, speed = 40 }: { children: React.ReactNode; className?: string; speed?: number }) {
  return (
    <div className={cn("mask-fade-x flex overflow-hidden", className)}>
      <div className="animate-marquee flex shrink-0 items-center" style={{ animationDuration: `${speed}s` }}>
        {children}
        {children}
      </div>
    </div>
  )
}
