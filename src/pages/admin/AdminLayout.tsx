import {
  Bell,
  Building2,
  ChevronsUpDown,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Megaphone,
  MessageCircle,
  Package,
  PencilRuler,
  RotateCcw,
  Truck,
  UserCog,
  Users,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Logo, LogoMark } from "@/components/brand/logo"
import { WhatsAppGlyph } from "@/components/admin/core-ui"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Switch } from "@/components/ui/switch"
import { timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useApp } from "@/store/app-store"

type NavItem = { to: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number; badgeTone?: "signal" | "green" }

function useNavGroups() {
  const newQuotes = useApp((s) => s.quotes.filter((q) => q.status === "new").length)
  const live = useApp((s) => s.deliveries.filter((d) => d.status === "in_progress").length)
  const unread = useApp((s) => s.notifications.filter((n) => !n.read).length)
  const groups: { label: string; items: NavItem[] }[] = [
    { label: "Overview", items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
    {
      label: "Website",
      items: [
        { to: "/admin/content", label: "Website Content", icon: PencilRuler },
        { to: "/admin/products", label: "Products", icon: Package },
        { to: "/admin/posts", label: "Posts & Social", icon: Megaphone },
      ],
    },
    {
      label: "Sales",
      items: [
        { to: "/admin/quotes", label: "Quote Requests", icon: FileText, badge: newQuotes, badgeTone: "signal" },
        { to: "/admin/clients", label: "Clients", icon: Users },
      ],
    },
    {
      label: "Operations",
      items: [
        { to: "/admin/deliveries", label: "Deliveries", icon: Truck },
        { to: "/admin/tracking", label: "Live Tracking", icon: MapPinned, badge: live, badgeTone: "green" },
        { to: "/admin/staff", label: "Staff", icon: UserCog },
      ],
    },
    {
      label: "System",
      items: [
        { to: "/admin/notifications", label: "WhatsApp Log", icon: MessageCircle, badge: unread, badgeTone: "green" },
        { to: "/admin/settings", label: "Business Settings", icon: Building2 },
      ],
    },
  ]
  return groups
}

const TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/content": "Website Content",
  "/admin/products": "Products",
  "/admin/posts": "Posts & Social",
  "/admin/quotes": "Quote Requests",
  "/admin/clients": "Clients",
  "/admin/deliveries": "Deliveries",
  "/admin/tracking": "Live Tracking",
  "/admin/staff": "Staff",
  "/admin/notifications": "WhatsApp Log",
  "/admin/settings": "Business Settings",
}

function AppSidebar() {
  const groups = useNavGroups()
  const { pathname } = useLocation()
  const { setOpenMobile, isMobile } = useSidebar()
  const session = useApp((s) => s.adminSession)
  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="px-3 pt-4 pb-2">
        <Link to="/admin" className="flex items-center gap-2 overflow-hidden" onClick={() => isMobile && setOpenMobile(false)}>
          <Logo variant="white" className="h-8 group-data-[collapsible=icon]:hidden" />
          <LogoMark className="hidden h-8 group-data-[collapsible=icon]:block" />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel className="text-sidebar-foreground/45 uppercase tracking-wider text-[10px]">{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((it) => {
                  const active = it.to === "/admin" ? pathname === "/admin" : pathname.startsWith(it.to)
                  return (
                    <SidebarMenuItem key={it.to}>
                      <SidebarMenuButton asChild isActive={active} tooltip={it.label} className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-white data-[active=true]:shadow-[inset_3px_0_0_var(--signal)]">
                        <NavLink to={it.to} end={it.to === "/admin"} onClick={() => isMobile && setOpenMobile(false)}>
                          <it.icon />
                          <span>{it.label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                      {it.badge ? (
                        <SidebarMenuBadge className={cn("rounded-full px-1.5 text-[10px] text-white", it.badgeTone === "green" ? "bg-emerald-500" : "bg-signal")}>{it.badge}</SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="p-3">
        <div className="flex items-center gap-2.5 rounded-lg bg-sidebar-accent/60 p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:bg-transparent">
          <Avatar className="size-8 rounded-lg">
            <AvatarFallback className="rounded-lg bg-signal text-xs font-semibold text-white">AD</AvatarFallback>
          </Avatar>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <div className="truncate text-sm font-medium text-white">OptoTech Admin</div>
            <div className="truncate text-xs text-sidebar-foreground/60">{session?.phone}</div>
          </div>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function NotificationBell() {
  const notifications = useApp((s) => s.notifications)
  const markAllRead = useApp((s) => s.markAllRead)
  const unread = notifications.filter((n) => !n.read).length
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="size-4.5" />
          {unread ? <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-signal px-1 text-[9px] leading-4 font-bold text-white">{unread}</span> : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,380px)] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="font-medium">Notifications</div>
          <Button variant="link" size="xs" onClick={markAllRead} disabled={!unread}>
            Mark all read
          </Button>
        </div>
        <ScrollArea className="max-h-96">
          <div className="divide-y">
            {notifications.slice(0, 12).map((n) => (
              <Link key={n.id} to="/admin/notifications" className={cn("flex gap-3 px-4 py-3 text-sm transition hover:bg-muted/60", !n.read && "bg-brand/[0.04]")}>
                <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", n.channel === "whatsapp" ? "bg-whatsapp/15 text-[#128C7E]" : "bg-brand/10 text-brand")}>
                  {n.channel === "whatsapp" ? <WhatsAppGlyph /> : <Bell className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{n.title}</span>
                    {!n.read ? <span className="size-2 shrink-0 rounded-full bg-signal" /> : null}
                  </div>
                  <div className="line-clamp-2 text-xs text-muted-foreground">{n.body}</div>
                  <div className="mt-1 text-[11px] text-muted-foreground/80">
                    → {n.toName} · {timeAgo(n.at)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </ScrollArea>
        <div className="border-t p-2">
          <Button asChild variant="ghost" size="sm" className="w-full">
            <Link to="/admin/notifications">Open WhatsApp log</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Pops a WhatsApp-style toast whenever a new lead or ride notification lands (also from other tabs). */
function LiveNotificationToasts() {
  const latest = useApp((s) => s.notifications[0])
  const lastId = useRef(latest?.id)
  useEffect(() => {
    if (!latest || latest.id === lastId.current) return
    lastId.current = latest.id
    if (latest.channel !== "whatsapp" || (latest.kind !== "ride" && latest.kind !== "lead")) return
    toast(latest.title, {
      description: latest.body.split("\n").slice(0, 3).join(" · "),
      icon: <WhatsAppGlyph className="size-5 text-[#25D366]" />,
      duration: 8000,
      action: { label: "Open", onClick: () => (window.location.href = latest.kind === "ride" ? "/admin/tracking" : "/admin/quotes") },
      classNames: { title: "font-semibold" },
    })
  }, [latest])
  return null
}

export default function AdminLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const editMode = useApp((s) => s.editMode)
  const setEditMode = useApp((s) => s.setEditMode)
  const logoutAdmin = useApp((s) => s.logoutAdmin)
  const resetDemo = useApp((s) => s.resetDemo)
  const loginAdmin = useApp((s) => s.loginAdmin)
  const session = useApp((s) => s.adminSession)
  const [resetOpen, setResetOpen] = useState(false)
  const title = TITLES[pathname] ?? "Admin"

  return (
    <SidebarProvider>
      <LiveNotificationToasts />
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-muted/40">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md sm:px-5">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mx-1 h-5" />
          <div className="min-w-0 flex-1">
            <div className="hidden text-[11px] text-muted-foreground sm:block">Admin / {title}</div>
            <div className="truncate font-display text-sm font-semibold text-navy sm:text-[15px]">{title}</div>
          </div>
          <div className="hidden items-center gap-2 rounded-lg border bg-background px-2.5 py-1.5 md:flex">
            <Switch id="edit-mode" checked={editMode} onCheckedChange={(v) => { setEditMode(v); if (v) toast.success("Edit mode is on", { description: "Open the website — every section now shows an Edit button.", action: { label: "Open site", onClick: () => window.open("/", "_blank") } }) }} />
            <Label htmlFor="edit-mode" className="cursor-pointer text-xs font-medium">Edit on website</Label>
          </div>
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <a href="/" target="_blank" rel="noreferrer">
              <ExternalLink /> View website
            </a>
          </Button>
          <NotificationBell />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5 px-1.5">
                <Avatar className="size-7 rounded-md">
                  <AvatarFallback className="rounded-md bg-navy text-[10px] font-semibold text-white">AD</AvatarFallback>
                </Avatar>
                <ChevronsUpDown className="hidden size-3.5 text-muted-foreground sm:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel>
                <div className="font-medium">OptoTech Admin</div>
                <div className="text-xs font-normal text-muted-foreground">{session?.phone}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="md:hidden" onSelect={() => setEditMode(!editMode)}>
                <PencilRuler /> {editMode ? "Turn off" : "Turn on"} edit on website
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="sm:hidden">
                <a href="/" target="_blank" rel="noreferrer">
                  <ExternalLink /> View website
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/admin/settings">
                  <Building2 /> Business settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setResetOpen(true)}>
                <RotateCcw /> Reset demo data
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => {
                  logoutAdmin()
                  navigate("/admin/login")
                }}
              >
                <LogOut /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </SidebarInset>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset all demo data?</AlertDialogTitle>
            <AlertDialogDescription>Products, content, clients, quotes, staff, deliveries and posts go back to the original demo data. Anything added during this demo is removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const phone = session?.phone ?? ""
                resetDemo()
                loginAdmin(phone)
                toast.success("Demo data reset")
              }}
            >
              Reset data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  )
}
