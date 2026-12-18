import { motion } from "motion/react"
import { useId, useState } from "react"
import { FIBER_COLORS } from "@/data/products"
import type { CableLayer } from "@/lib/types"
import { cn } from "@/lib/utils"

/**
 * Stylised cut-away of a cable: each layer is stripped back a little further,
 * like a real prepared cable end. Hover/tap a layer to highlight it.
 */
export function CableArt({
  layers,
  className,
  interactive = false,
  active: activeProp,
  onActiveChange,
  showLabels = false,
}: {
  layers: CableLayer[]
  className?: string
  interactive?: boolean
  active?: number | null
  onActiveChange?: (i: number | null) => void
  showLabels?: boolean
}) {
  const uid = useId().replace(/:/g, "")
  const [localActive, setLocalActive] = useState<number | null>(null)
  const active = activeProp !== undefined ? activeProp : localActive
  const setActive = (i: number | null) => {
    setLocalActive(i)
    onActiveChange?.(i)
  }

  const W = 640
  const H = 220
  const cy = H / 2
  const n = Math.max(layers.length, 1)
  const outerH = 150
  const innerH = 30
  const startX = 18
  const firstLen = 230
  const seg = (W - firstLen - 120) / n

  const isFiber = (l: CableLayer) => /fibre|fiber|buffer/i.test(l.name)
  const isTubes = (l: CableLayer) => /tube/i.test(l.name) && /loose/i.test(l.name)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("w-full h-auto overflow-visible", className)} role="img" aria-label="Cable cross-section">
      <defs>
        <linearGradient id={`shade-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="35%" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="70%" stopColor="#000" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
        <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {layers.map((l, i) => {
        const h = outerH - ((outerH - innerH) * i) / Math.max(n - 1, 1)
        const x1 = startX + (i === 0 ? 0 : 0)
        const x2 = startX + firstLen + seg * i
        const dim = active !== null && active !== i
        const y = cy - h / 2
        const rx = h / 7

        if (isFiber(l) && i === n - 1) {
          // fan of fibres
          const count = 8
          return (
            <motion.g
              key={i}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: dim ? 0.25 : 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.6 }}
              onMouseEnter={interactive ? () => setActive(i) : undefined}
              onMouseLeave={interactive ? () => setActive(null) : undefined}
              onClick={interactive ? () => setActive(active === i ? null : i) : undefined}
              className={interactive ? "cursor-pointer" : undefined}
            >
              {Array.from({ length: count }).map((_, k) => {
                const spread = (k - (count - 1) / 2) * 9
                const sx = x2 - 30
                const ex = Math.min(W - 10, x2 + 90 + (k % 3) * 8)
                const c = FIBER_COLORS[k % FIBER_COLORS.length]
                return (
                  <g key={k}>
                    <path d={`M ${sx} ${cy + spread * 0.25} C ${sx + 40} ${cy + spread * 0.3}, ${ex - 50} ${cy + spread}, ${ex} ${cy + spread * 1.1}`} stroke={c} strokeWidth={3.2} fill="none" strokeLinecap="round" />
                    <circle cx={ex} cy={cy + spread * 1.1} r={2.6} fill="#9BE7FF" filter={`url(#glow-${uid})`}>
                      <animate attributeName="opacity" values="0.4;1;0.4" dur={`${1.6 + k * 0.17}s`} repeatCount="indefinite" />
                    </circle>
                  </g>
                )
              })}
            </motion.g>
          )
        }

        return (
          <motion.g
            key={i}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: dim ? 0.3 : 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
            onMouseEnter={interactive ? () => setActive(i) : undefined}
            onMouseLeave={interactive ? () => setActive(null) : undefined}
            onClick={interactive ? () => setActive(active === i ? null : i) : undefined}
            className={interactive ? "cursor-pointer" : undefined}
          >
            <rect x={x1} y={y} width={x2 - x1} height={h} rx={rx} fill={l.color} />
            {isTubes(l) ? (
              <g>
                {[0, 1, 2, 3, 4, 5].map((k) => {
                  const th = h / 3.4
                  const ty = y + 3 + ((h - th - 6) * k) / 5
                  return <rect key={k} x={x2 - 60} y={ty} width={60 + (k % 2) * 6} height={th * 0.9} rx={th / 2.4} fill={FIBER_COLORS[k]} stroke="#0003" strokeWidth={0.8} />
                })}
              </g>
            ) : null}
            {/aramid/i.test(l.name) ? (
              <g opacity={0.55}>
                {Array.from({ length: 10 }).map((_, k) => (
                  <path key={k} d={`M ${x2 - 70 + k * 4} ${y + 2} q 6 ${h / 2} 0 ${h - 4}`} stroke="#B8860B" strokeWidth={1} fill="none" />
                ))}
              </g>
            ) : null}
            {/corrugated/i.test(l.name) ? (
              <g opacity={0.5}>
                {Array.from({ length: 14 }).map((_, k) => (
                  <line key={k} x1={x2 - 80 + k * 6} y1={y + 3} x2={x2 - 80 + k * 6} y2={y + h - 3} stroke="#000" strokeWidth={1.2} />
                ))}
              </g>
            ) : null}
            {/(wires|clad)/i.test(l.name) ? (
              <g opacity={0.5}>
                {Array.from({ length: 9 }).map((_, k) => (
                  <line key={k} x1={x2 - 90 + k * 10} y1={y + 2} x2={x2 - 70 + k * 10} y2={y + h - 2} stroke="#fff" strokeWidth={2} />
                ))}
              </g>
            ) : null}
            <rect x={x1} y={y} width={x2 - x1} height={h} rx={rx} fill={`url(#shade-${uid})`} pointerEvents="none" />
            <ellipse cx={x2 - 1} cy={cy} rx={Math.max(4, h / 9)} ry={h / 2 - 0.5} fill={l.color} stroke="#0004" strokeWidth={1} />
            <ellipse cx={x2 - 1} cy={cy} rx={Math.max(4, h / 9)} ry={h / 2 - 0.5} fill="#000" opacity={0.15} pointerEvents="none" />
            {active === i ? <rect x={x1 - 2} y={y - 2} width={x2 - x1 + 4} height={h + 4} rx={rx + 2} fill="none" stroke="var(--signal)" strokeWidth={2.5} strokeDasharray="6 4" /> : null}
          </motion.g>
        )
      })}

      {showLabels &&
        layers.map((l, i) => {
          const h = outerH - ((outerH - innerH) * i) / Math.max(n - 1, 1)
          const x2 = startX + firstLen + seg * i
          const lx = isFiber(l) && i === n - 1 ? x2 + 40 : x2 - 16
          const top = i % 2 === 0
          const ly = top ? cy - h / 2 : cy + h / 2
          const ty = top ? 14 : H - 6
          return (
            <motion.g key={`lbl-${i}`} initial={{ opacity: 0 }} animate={{ opacity: active === null || active === i ? 1 : 0.25 }} transition={{ delay: 0.6 + i * 0.05 }}>
              <line x1={lx} y1={ly} x2={lx} y2={top ? ty + 4 : ty - 12} stroke="currentColor" strokeOpacity={0.35} strokeWidth={1} />
              <circle cx={lx} cy={ly} r={3} fill="var(--signal)" />
              <text x={lx} y={ty} textAnchor="middle" fontSize={11} fontWeight={600} fill="currentColor" className="font-display">
                {i + 1}
              </text>
            </motion.g>
          )
        })}
    </svg>
  )
}
