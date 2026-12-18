import { Building2, Cable, House, LayoutGrid, Plug, Split, UtilityPole, Wrench } from "lucide-react"
import { ArrowRight, ChevronDown, ClipboardList, Mail, MapPin, Menu, Phone, PencilLine, Trash2, X } from "lucide-react"
import { FacebookIcon as Facebook, InstagramIcon as Instagram, LinkedinIcon as Linkedin, YoutubeIcon as Youtube } from "@/components/common/brand-icons"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { UNIT_LABEL } from "@/data/products"
import { telLink, waLink } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"
import { QtyStepper } from "./add-to-quote"
import { ProductVisual } from "./product-card"

const NAV = [
  { to: "/about", label: "About" },
  { to: "/products", label: "Products", mega: true },
  { to: "/solutions", label: "Solutions" },
  { to: "/projects", label: "Projects" },
  { to: "/quality", label: "Quality" },
  { to: "/news", label: "News" },
  { to: "/contact", label: "Contact" },
]

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = { Building2, Cable, House, LayoutGrid, Plug, Split, UtilityPole, Wrench }

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const I = CATEGORY_ICONS[name] ?? Cable
  return <I className={className} />
}

function useScrolled(threshold = 24) {
  const [s, setS] = useState(false)
  useEffect(() => {
    const on = () => setS(window.scrollY > threshold)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [threshold])
  return s
}

function MegaMenu({ onClose }: { onClose: () => void }) {
  const categories = useApp((s) => s.categories)
  const products = useApp((s) => s.products)
  const [hover, setHover] = useState(categories[0]?.id)
  const cat = categories.find((c) => c.id === hover)!
  const list = products.filter((p) => p.categoryId === hover && p.status === "active").slice(0, 6)
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} className="absolute inset-x-0 top-full pt-3">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border bg-white text-foreground shadow-2xl shadow-navy/20">
        <div className="grid grid-cols-[260px_1fr_300px]">
          <div className="border-r bg-muted/40 p-3">
            {categories.map((c) => (
              <Link key={c.id} to={`/products?category=${c.id}`} onMouseEnter={() => setHover(c.id)} onClick={onClose} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition", hover === c.id ? "bg-white font-semibold text-navy shadow-sm" : "text-slate-600 hover:text-navy")}>
                <span className="flex size-8 items-center justify-center rounded-lg text-white" style={{ background: c.accent }}>
                  <CategoryIcon name={c.icon} className="size-4" />
                </span>
                {c.name}
              </Link>
            ))}
          </div>
          <div className="p-6">
            <div className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{cat.name}</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
              {list.map((p) => (
                <Link key={p.id} to={`/products/${p.slug}`} onClick={onClose} className="group rounded-lg px-2 py-2 hover:bg-muted">
                  <div className="text-sm font-medium text-navy group-hover:text-brand">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.code}</div>
                </Link>
              ))}
            </div>
            <Link to={`/products?category=${cat.id}`} onClick={onClose} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
              View all {cat.name} <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="relative overflow-hidden">
            <img src={cat.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <div className="font-display text-lg font-semibold">{cat.short}</div>
              <p className="mt-1 text-xs text-white/75">{cat.description}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function QuoteDrawer({ trigger }: { trigger: React.ReactNode }) {
  const cart = useApp((s) => s.cart)
  const products = useApp((s) => s.products)
  const update = useApp((s) => s.updateCartItem)
  const remove = useApp((s) => s.removeFromCart)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="font-display text-xl">Your quote request</SheetTitle>
          <p className="text-sm text-muted-foreground">No payment needed — our team replies with pricing.</p>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <ClipboardList className="size-7" />
              </div>
              <div className="font-display text-lg font-semibold text-navy">Your quote is empty</div>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">Add cables and components from the catalogue to request one combined quotation.</p>
              <Button className="mt-5 bg-brand" onClick={() => { setOpen(false); navigate("/products") }}>
                Browse products
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              <AnimatePresence initial={false}>
                {cart.map((item) => {
                  const p = products.find((x) => x.id === item.productId)
                  if (!p) return null
                  return (
                    <motion.li key={item.productId} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex gap-3 rounded-xl border p-3">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border">
                        <ProductVisual product={p} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-navy">{p.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {p.code}
                              {item.variant ? ` · ${item.variant}` : ""}
                            </div>
                          </div>
                          <button onClick={() => remove(item.productId)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="scale-90 origin-left">
                            <QtyStepper value={item.qty} onChange={(n) => update(item.productId, { qty: n || 1 })} />
                          </div>
                          <span className="-ml-3 text-xs text-muted-foreground">{UNIT_LABEL[item.unit]}</span>
                        </div>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>
        {cart.length ? (
          <div className="border-t p-5 pb-safe">
            <Button size="lg" className="h-12 w-full bg-brand text-base hover:bg-brand-deep" onClick={() => { setOpen(false); navigate("/quote") }}>
              Continue — {cart.length} item{cart.length > 1 ? "s" : ""} <ArrowRight className="size-4" />
            </Button>
            <Button variant="ghost" className="mt-2 w-full" onClick={() => { setOpen(false); navigate("/products") }}>
              Add more products
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

function Header() {
  const scrolled = useScrolled()
  const { pathname } = useLocation()
  const [mega, setMega] = useState(false)
  const [mobile, setMobile] = useState(false)
  const cartCount = useApp((s) => s.cart.length)
  const settings = useApp((s) => s.settings)
  const categories = useApp((s) => s.categories)
  const solid = scrolled || mega || pathname === "/quote"

  useEffect(() => {
    setMega(false)
    setMobile(false)
  }, [pathname])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={cn("hidden border-b text-xs transition-all duration-300 lg:block", solid ? "h-0 overflow-hidden border-transparent opacity-0" : "h-9 border-white/10 text-white/70")}>
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-8">
          <div className="flex items-center gap-5">
            <a href={telLink(settings.phone)} className="flex items-center gap-1.5 hover:text-white">
              <Phone className="size-3.5" /> {settings.phone}
            </a>
            <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-white">
              <Mail className="size-3.5" /> {settings.email}
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span>ISO 9001:2015 certified manufacturer</span>
            <span className="h-3 w-px bg-white/20" />
            <Link to="/demo" className="hover:text-white">Demo hub</Link>
          </div>
        </div>
      </div>
      <div className={cn("transition-all duration-300", solid ? "border-b bg-white/90 shadow-sm backdrop-blur-xl" : "bg-transparent")} onMouseLeave={() => setMega(false)}>
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:h-[72px]">
          <Link to="/" className="shrink-0">
            <Logo variant={solid ? "color" : "white"} className="h-8 lg:h-9" />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                onMouseEnter={() => setMega(!!n.mega)}
                className={({ isActive }) => cn("relative flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition", solid ? "text-slate-700 hover:bg-muted hover:text-navy" : "text-white/85 hover:bg-white/10 hover:text-white", isActive && (solid ? "text-brand" : "text-white"))}
              >
                {({ isActive }) => (
                  <>
                    {n.label}
                    {n.mega ? <ChevronDown className={cn("size-3.5 transition", mega && "rotate-180")} /> : null}
                    {isActive ? <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-signal" /> : null}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <QuoteDrawer
              trigger={
                <Button variant="ghost" className={cn("relative rounded-full", !solid && "text-white hover:bg-white/10 hover:text-white")}>
                  <ClipboardList className="size-5" />
                  <span className="hidden sm:inline">Quote</span>
                  <AnimatePresence>
                    {cartCount ? (
                      <motion.span key={cartCount} initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-signal text-[10px] font-bold text-white sm:static sm:size-5">
                        {cartCount}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </Button>
              }
            />
            <Button asChild className="hidden rounded-full bg-signal px-5 hover:bg-signal/90 md:inline-flex">
              <Link to="/quote">Get a quote</Link>
            </Button>
            <Sheet open={mobile} onOpenChange={setMobile}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className={cn("rounded-full lg:hidden", !solid && "text-white hover:bg-white/10 hover:text-white")} aria-label="Menu">
                  <Menu className="size-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full gap-0 bg-navy p-0 text-white sm:max-w-sm [&>button]:hidden">
                <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
                  <Logo variant="white" className="h-8" />
                  <Button variant="ghost" size="icon" onClick={() => setMobile(false)} className="text-white hover:bg-white/10 hover:text-white" aria-label="Close">
                    <X className="size-6" />
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-6">
                  <nav className="space-y-1">
                    {[{ to: "/", label: "Home" }, ...NAV].map((n, i) => (
                      <motion.div key={n.to} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                        <NavLink to={n.to} end className={({ isActive }) => cn("flex items-center justify-between rounded-xl px-3 py-3 font-display text-2xl font-medium", isActive ? "bg-white/10 text-white" : "text-white/75")}>
                          {n.label}
                          <ArrowRight className="size-5 opacity-40" />
                        </NavLink>
                      </motion.div>
                    ))}
                  </nav>
                  <div className="mt-8 text-xs font-semibold tracking-wider text-white/40 uppercase">Product families</div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {categories.map((c) => (
                      <Link key={c.id} to={`/products?category=${c.id}`} className="flex items-center gap-2 rounded-xl bg-white/5 p-2.5 text-xs text-white/80">
                        <span style={{ color: c.accent }}><CategoryIcon name={c.icon} className="size-4 shrink-0" /></span>
                        <span className="leading-tight">{c.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-white/10 p-5 pb-safe">
                  <Button asChild variant="secondary" className="h-12 rounded-xl">
                    <a href={telLink(settings.phone)}>
                      <Phone className="size-4" /> Call
                    </a>
                  </Button>
                  <Button asChild className="h-12 rounded-xl bg-whatsapp text-white hover:bg-whatsapp/90">
                    <a href={waLink(settings.whatsapp, "Hello OptoTech, I'd like a quotation.")} target="_blank" rel="noreferrer">
                      <WhatsAppIcon className="size-4" /> WhatsApp
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <AnimatePresence>{mega ? <MegaMenu onClose={() => setMega(false)} /> : null}</AnimatePresence>
        </div>
      </div>
    </header>
  )
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37A9.86 9.86 0 0 1 2.16 11.9C2.16 6.45 6.6 2 12.06 2c2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.9-9.89 9.9m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41" />
    </svg>
  )
}

function WhatsAppFab() {
  const settings = useApp((s) => s.settings)
  const { pathname } = useLocation()
  const [hint, setHint] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setHint(true), 6000)
    const t2 = setTimeout(() => setHint(false), 14000)
    return () => {
      clearTimeout(t)
      clearTimeout(t2)
    }
  }, [])
  if (pathname === "/quote") return null
  return (
    <div className={cn("fixed right-4 bottom-4 z-40 flex items-end gap-3 sm:right-6 sm:bottom-6", pathname.startsWith("/products/") && "max-sm:hidden")}>
      <AnimatePresence>
        {hint ? (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} className="mb-2 hidden max-w-[220px] rounded-2xl rounded-br-sm bg-white p-3 text-sm shadow-xl sm:block">
            <div className="font-semibold text-navy">Need help choosing a cable?</div>
            <div className="text-xs text-muted-foreground">Chat with a sales engineer on WhatsApp.</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <a href={waLink(settings.whatsapp, "Hello OptoTech, I need help choosing a cable.")} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="relative flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-xl shadow-emerald-900/30 transition hover:scale-105">
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-whatsapp" />
        <WhatsAppIcon className="relative size-7" />
      </a>
    </div>
  )
}

function AdminEditBar() {
  const session = useApp((s) => s.adminSession)
  const editMode = useApp((s) => s.editMode)
  const setEditMode = useApp((s) => s.setEditMode)
  if (!session) return null
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-navy/95 py-2 pr-2 pl-4 text-sm text-white shadow-2xl backdrop-blur">
      <PencilLine className="size-4 text-signal" />
      <span className="hidden sm:inline">Admin edit mode</span>
      <Switch checked={editMode} onCheckedChange={setEditMode} aria-label="Toggle edit mode" />
      <Button asChild size="sm" variant="secondary" className="rounded-full">
        <Link to="/admin">Dashboard</Link>
      </Button>
    </div>
  )
}

function Footer() {
  const settings = useApp((s) => s.settings)
  const categories = useApp((s) => s.categories)
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div className="bg-grid absolute inset-0 opacity-30" />
      <div className="relative mx-auto max-w-7xl px-5 pt-16 pb-8 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo variant="white" className="h-10" />
            <p className="mt-5 max-w-sm text-sm text-white/65">{settings.tagline}. ISO 9001:2015 certified, manufacturing in the Hattar Special Economic Zone.</p>
            <div className="mt-6 flex gap-2">
              {[
                { i: Facebook, h: settings.socials.facebook },
                { i: Instagram, h: settings.socials.instagram },
                { i: Linkedin, h: settings.socials.linkedin },
                { i: Youtube, h: settings.socials.youtube },
              ].map(({ i: I, h }) => (
                <a key={h} href={h} target="_blank" rel="noreferrer" className="flex size-10 items-center justify-center rounded-full bg-white/8 text-white/80 transition hover:bg-signal hover:text-white">
                  <I className="size-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-4 text-xs font-semibold tracking-wider text-white/40 uppercase">Products</div>
            <ul className="space-y-2.5 text-sm text-white/75">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link to={`/products?category=${c.id}`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-4 text-xs font-semibold tracking-wider text-white/40 uppercase">Company</div>
            <ul className="space-y-2.5 text-sm text-white/75">
              {[...NAV.filter((n) => n.to !== "/products"), { to: "/quote", label: "Request a quote" }].map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-4 text-xs font-semibold tracking-wider text-white/40 uppercase">Get in touch</div>
            <ul className="space-y-3.5 text-sm text-white/75">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-signal" /> {settings.address}
              </li>
              <li>
                <a href={telLink(settings.phone)} className="flex gap-3 hover:text-white">
                  <Phone className="size-4 shrink-0 text-signal" /> {settings.phone}
                </a>
              </li>
              <li>
                <a href={waLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-white">
                  <WhatsAppIcon className="size-4 shrink-0 text-whatsapp" /> {settings.whatsapp}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`} className="flex gap-3 hover:text-white">
                  <Mail className="size-4 shrink-0 text-signal" /> {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <div>© {new Date().getFullYear()} {settings.companyName} All rights reserved.</div>
          <div className="flex gap-5">
            <Link to="/admin/login" className="hover:text-white">Admin login</Link>
            <Link to="/staff/login" className="hover:text-white">Staff login</Link>
            <span>Designed & developed by GoDesign</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default function PublicLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <WhatsAppFab />
      <AdminEditBar />
    </div>
  )
}
