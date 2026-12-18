import { lazy, Suspense, useEffect } from "react"
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import PublicLayout from "@/components/public/PublicLayout"
import { fetchRoute } from "@/lib/geo"
import { useApp } from "@/store/app-store"

const Home = lazy(() => import("@/pages/public/Home"))
const About = lazy(() => import("@/pages/public/About"))
const Products = lazy(() => import("@/pages/public/Products"))
const ProductDetail = lazy(() => import("@/pages/public/ProductDetail"))
const Solutions = lazy(() => import("@/pages/public/Solutions"))
const Projects = lazy(() => import("@/pages/public/Projects"))
const Quality = lazy(() => import("@/pages/public/Quality"))
const News = lazy(() => import("@/pages/public/News"))
const Contact = lazy(() => import("@/pages/public/Contact"))
const Quote = lazy(() => import("@/pages/public/Quote"))
const DemoHub = lazy(() => import("@/pages/public/DemoHub"))
const NotFound = lazy(() => import("@/pages/public/NotFound"))

const AdminLogin = lazy(() => import("@/pages/admin/AdminLogin"))
const AdminLayout = lazy(() => import("@/pages/admin/AdminLayout"))
const Dashboard = lazy(() => import("@/pages/admin/Dashboard"))
const Content = lazy(() => import("@/pages/admin/Content"))
const AdminProducts = lazy(() => import("@/pages/admin/AdminProducts"))
const Quotes = lazy(() => import("@/pages/admin/Quotes"))
const Clients = lazy(() => import("@/pages/admin/Clients"))
const Settings = lazy(() => import("@/pages/admin/Settings"))
const Notifications = lazy(() => import("@/pages/admin/Notifications"))
const Posts = lazy(() => import("@/pages/admin/Posts"))
const StaffAdmin = lazy(() => import("@/pages/admin/StaffAdmin"))
const Deliveries = lazy(() => import("@/pages/admin/Deliveries"))
const Tracking = lazy(() => import("@/pages/admin/Tracking"))

const StaffLogin = lazy(() => import("@/pages/staff/StaffLogin"))
const StaffLayout = lazy(() => import("@/pages/staff/StaffLayout"))
const StaffHome = lazy(() => import("@/pages/staff/StaffHome"))
const StaffHistory = lazy(() => import("@/pages/staff/StaffHistory"))
const StaffDelivery = lazy(() => import("@/pages/staff/StaffDelivery"))
const StaffProfile = lazy(() => import("@/pages/staff/StaffProfile"))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }, [pathname])
  return null
}

/** Swap estimated straight-line routes for real road routes once the app loads. */
function RouteUpgrader() {
  const deliveries = useApp((s) => s.deliveries)
  const updateDelivery = useApp((s) => s.updateDelivery)
  useEffect(() => {
    const pending = deliveries.filter((d) => d.route.source === "estimate").slice(0, 6)
    pending.forEach(async (d) => {
      const r = await fetchRoute(d.pickup, d.dropoff)
      if (r.source === "osrm") updateDelivery(d.id, { route: r })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliveries.length])
  return null
}

function RequireAdmin() {
  const ok = useApp((s) => !!s.adminSession)
  return ok ? <Outlet /> : <Navigate to="/admin/login" replace />
}
function RequireStaff() {
  const ok = useApp((s) => !!s.staffSession)
  return ok ? <Outlet /> : <Navigate to="/staff/login" replace />
}

function Loader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="size-8 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <TooltipProvider delayDuration={200}>
        <ScrollToTop />
        <RouteUpgrader />
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="products" element={<Products />} />
              <Route path="products/:slug" element={<ProductDetail />} />
              <Route path="solutions" element={<Solutions />} />
              <Route path="projects" element={<Projects />} />
              <Route path="quality" element={<Quality />} />
              <Route path="news" element={<News />} />
              <Route path="contact" element={<Contact />} />
              <Route path="quote" element={<Quote />} />
            </Route>
            <Route path="demo" element={<DemoHub />} />

            <Route path="admin/login" element={<AdminLogin />} />
            <Route element={<RequireAdmin />}>
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="content" element={<Content />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="quotes" element={<Quotes />} />
                <Route path="clients" element={<Clients />} />
                <Route path="posts" element={<Posts />} />
                <Route path="staff" element={<StaffAdmin />} />
                <Route path="deliveries" element={<Deliveries />} />
                <Route path="tracking" element={<Tracking />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Route>

            <Route path="staff/login" element={<StaffLogin />} />
            <Route element={<RequireStaff />}>
              <Route path="staff" element={<StaffLayout />}>
                <Route index element={<StaffHome />} />
                <Route path="history" element={<StaffHistory />} />
                <Route path="delivery/:id" element={<StaffDelivery />} />
                <Route path="profile" element={<StaffProfile />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Toaster position="top-center" richColors closeButton />
      </TooltipProvider>
    </BrowserRouter>
  )
}
