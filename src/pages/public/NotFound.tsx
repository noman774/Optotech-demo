import { Link } from "react-router-dom"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="bg-navy-radial flex min-h-svh flex-col items-center justify-center px-6 text-center text-white">
      <Logo variant="white" className="h-10" />
      <div className="mt-10 font-display text-8xl font-bold text-gradient-brand">404</div>
      <p className="mt-3 text-white/70">This link seems to have lost its signal.</p>
      <Button asChild className="mt-8 rounded-full bg-white text-navy hover:bg-white/90">
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  )
}
