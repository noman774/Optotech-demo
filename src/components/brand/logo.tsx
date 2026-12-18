import { cn } from "@/lib/utils"

export function Logo({ variant = "color", className }: { variant?: "color" | "white"; className?: string }) {
  return (
    <img
      src={variant === "white" ? "/brand/logo-horizontal-white.png" : "/brand/logo-horizontal.png"}
      alt="OptoTech Cables"
      className={cn("h-9 w-auto select-none", className)}
      draggable={false}
    />
  )
}

export function LogoMark({ className }: { className?: string }) {
  return <img src="/brand/logo-mark.png" alt="OptoTech" className={cn("h-9 w-auto select-none", className)} draggable={false} />
}
