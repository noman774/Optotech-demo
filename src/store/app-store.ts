import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { CONTENT_DEFAULTS } from "@/data/content"
import { CATEGORIES, PRODUCTS } from "@/data/products"
import { SEED_CLIENTS, SEED_DELIVERIES, SEED_NOTIFICATIONS, SEED_POSTS, SEED_QUOTES, SEED_SETTINGS, SEED_STAFF } from "@/data/seed"
import type { BusinessSettings, CartItem, Category, Client, Delivery, DeliveryEvent, Notification, Post, Product, Quote, Staff } from "@/lib/types"

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`
const nowIso = () => new Date().toISOString()

export interface AppState {
  content: Record<string, string>
  products: Product[]
  categories: Category[]
  clients: Client[]
  quotes: Quote[]
  staff: Staff[]
  deliveries: Delivery[]
  posts: Post[]
  settings: BusinessSettings
  notifications: Notification[]
  cart: CartItem[]
  adminSession: { phone: string; name: string } | null
  staffSession: { staffId: string } | null
  editMode: boolean

  setContent: (key: string, value: string) => void
  resetContent: (keys: string[]) => void

  upsertProduct: (p: Product) => void
  deleteProduct: (id: string) => void

  upsertClient: (c: Client) => void
  deleteClient: (id: string) => void

  updateQuote: (id: string, patch: Partial<Quote>) => void
  deleteQuote: (id: string) => void
  submitQuote: (client: Omit<Client, "id" | "createdAt" | "source">, extra: { message?: string; deliveryCity?: string; requiredBy?: string }) => Quote

  upsertStaff: (s: Staff) => void
  deleteStaff: (id: string) => void

  createDelivery: (d: Omit<Delivery, "id" | "events" | "status" | "simSeconds">) => Delivery
  updateDelivery: (id: string, patch: Partial<Delivery>) => void
  addDeliveryEvent: (id: string, e: Omit<DeliveryEvent, "at">) => void
  startRide: (id: string) => void
  markPickedUp: (id: string) => void
  completeDelivery: (id: string, receivedBy: string) => void
  cancelDelivery: (id: string) => void

  upsertPost: (p: Post) => void
  deletePost: (id: string) => void
  sharePost: (id: string) => void

  updateSettings: (patch: Partial<BusinessSettings>) => void

  notify: (n: Omit<Notification, "id" | "at" | "read">) => void
  markAllRead: () => void

  addToCart: (item: CartItem) => void
  updateCartItem: (productId: string, patch: Partial<CartItem>) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void

  loginAdmin: (phone: string) => void
  logoutAdmin: () => void
  loginStaff: (staffId: string) => void
  logoutStaff: () => void
  setEditMode: (v: boolean) => void
  resetDemo: () => void
}

const seedState = () => ({
  content: { ...CONTENT_DEFAULTS },
  products: PRODUCTS,
  categories: CATEGORIES,
  clients: SEED_CLIENTS,
  quotes: SEED_QUOTES,
  staff: SEED_STAFF,
  deliveries: SEED_DELIVERIES,
  posts: SEED_POSTS,
  settings: SEED_SETTINGS,
  notifications: SEED_NOTIFICATIONS,
  cart: [] as CartItem[],
  adminSession: null,
  staffSession: null,
  editMode: false,
})

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      ...seedState(),

      setContent: (key, value) => set((s) => ({ content: { ...s.content, [key]: value } })),
      resetContent: (keys) =>
        set((s) => {
          const c = { ...s.content }
          keys.forEach((k) => (c[k] = CONTENT_DEFAULTS[k]))
          return { content: c }
        }),

      upsertProduct: (p) => set((s) => ({ products: s.products.some((x) => x.id === p.id) ? s.products.map((x) => (x.id === p.id ? p : x)) : [p, ...s.products] })),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),

      upsertClient: (c) => set((s) => ({ clients: s.clients.some((x) => x.id === c.id) ? s.clients.map((x) => (x.id === c.id ? c : x)) : [c, ...s.clients] })),
      deleteClient: (id) => set((s) => ({ clients: s.clients.filter((c) => c.id !== id) })),

      updateQuote: (id, patch) => set((s) => ({ quotes: s.quotes.map((q) => (q.id === id ? { ...q, ...patch } : q)) })),
      deleteQuote: (id) => set((s) => ({ quotes: s.quotes.filter((q) => q.id !== id) })),
      submitQuote: (clientData, extra) => {
        const s = get()
        const existing = s.clients.find((c) => c.phone.replace(/\D/g, "") === clientData.phone.replace(/\D/g, ""))
        const client: Client = existing ? { ...existing, ...clientData } : { ...clientData, id: uid("cl"), createdAt: nowIso(), source: "website" }
        const maxNum = Math.max(1040, ...s.quotes.map((q) => Number(q.id.split("-")[1]) || 0))
        const quote: Quote = { id: `RFQ-${maxNum + 1}`, clientId: client.id, items: s.cart, status: "new", createdAt: nowIso(), whatsappSent: true, source: "website", ...extra }
        const lines = s.cart.map((i) => {
          const p = s.products.find((x) => x.id === i.productId)
          return `• ${p?.name ?? i.productId}${i.variant ? ` (${i.variant})` : ""} — ${i.qty} ${i.unit}`
        })
        set({
          clients: existing ? s.clients.map((c) => (c.id === client.id ? client : c)) : [client, ...s.clients],
          quotes: [quote, ...s.quotes],
          cart: [],
        })
        get().notify({
          channel: "whatsapp",
          to: s.settings.whatsapp,
          toName: "OptoTech Business",
          title: `New quote request ${quote.id}`,
          body: `New quote from ${client.name} (${client.company || "Individual"})\nPhone: ${client.phone}\nEmail: ${client.email}\nCity: ${extra.deliveryCity || client.city}\n\nItems:\n${lines.join("\n")}${extra.message ? `\n\nNote: ${extra.message}` : ""}`,
          kind: "lead",
        })
        get().notify({ channel: "email", to: s.settings.leadEmail, toName: "Sales inbox", title: `RFQ ${quote.id} — ${client.name}`, body: `${lines.length} item(s) requested.`, kind: "lead" })
        return quote
      },

      upsertStaff: (st) => set((s) => ({ staff: s.staff.some((x) => x.id === st.id) ? s.staff.map((x) => (x.id === st.id ? st : x)) : [st, ...s.staff] })),
      deleteStaff: (id) => set((s) => ({ staff: s.staff.filter((x) => x.id !== id) })),

      createDelivery: (d) => {
        const s = get()
        const maxNum = Math.max(300, ...s.deliveries.map((x) => Number(x.id.split("-")[1]) || 0))
        const staff = s.staff.find((x) => x.id === d.staffId)
        const del: Delivery = { ...d, id: `DLV-${maxNum + 1}`, status: "scheduled", simSeconds: 180, events: [{ at: nowIso(), text: "Delivery scheduled by Admin", kind: "info" }, { at: nowIso(), text: `WhatsApp sent to ${staff?.name}`, kind: "notify" }] }
        set({ deliveries: [del, ...s.deliveries] })
        get().notify({
          channel: "whatsapp",
          to: staff?.phone ?? "",
          toName: staff?.name ?? "Staff",
          title: `New delivery ${del.id}`,
          body: `Assalam-o-Alaikum ${staff?.name?.split(" ")[0]}, new delivery assigned.\n\n📦 ${del.items}\n📍 Pickup: ${del.pickup.name}, ${del.pickup.address}\n🏁 Drop: ${del.dropoff.name}, ${del.dropoff.address}\n🗓 ${new Date(del.scheduledAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}\n📞 ${del.contactName} ${del.contactPhone}\n🛣 ${del.route.distanceKm} km\n\nOpen the OptoTech Staff app to start the ride.`,
          kind: "dispatch",
        })
        return del
      },
      updateDelivery: (id, patch) => set((s) => ({ deliveries: s.deliveries.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
      addDeliveryEvent: (id, e) => set((s) => ({ deliveries: s.deliveries.map((d) => (d.id === id ? { ...d, events: [...d.events, { ...e, at: nowIso() }] } : d)) })),
      startRide: (id) => {
        const s = get()
        const d = s.deliveries.find((x) => x.id === id)
        if (!d) return
        const staff = s.staff.find((x) => x.id === d.staffId)
        set({
          deliveries: s.deliveries.map((x) => (x.id === id ? { ...x, status: "in_progress", startedAt: nowIso(), events: [...x.events, { at: nowIso(), text: `Ride started by ${staff?.name}`, kind: "start" }] } : x)),
          staff: s.staff.map((x) => (x.id === d.staffId ? { ...x, status: "on_delivery" } : x)),
        })
        get().notify({ channel: "whatsapp", to: s.settings.whatsapp, toName: "OptoTech Business", title: `Ride started ${id}`, body: `🚚 ${staff?.name} started the ride for ${id}.\n${d.pickup.name} → ${d.dropoff.name} (${d.route.distanceKm} km).\nTrack live in the admin dashboard.`, kind: "ride" })
      },
      markPickedUp: (id) => {
        get().updateDelivery(id, { pickedUpAt: nowIso() })
        get().addDeliveryEvent(id, { text: "Goods loaded at pickup", kind: "pickup" })
      },
      completeDelivery: (id, receivedBy) => {
        const s = get()
        const d = s.deliveries.find((x) => x.id === id)
        if (!d) return
        const staff = s.staff.find((x) => x.id === d.staffId)
        set({
          deliveries: s.deliveries.map((x) => (x.id === id ? { ...x, status: "completed", completedAt: nowIso(), events: [...x.events, { at: nowIso(), text: `Delivered — received by ${receivedBy}`, kind: "complete" }] } : x)),
          staff: s.staff.map((x) => (x.id === d.staffId ? { ...x, status: "available" } : x)),
        })
        get().notify({ channel: "whatsapp", to: s.settings.whatsapp, toName: "OptoTech Business", title: `Delivered ${id}`, body: `✅ ${staff?.name} completed ${id} at ${d.dropoff.name}. Received by ${receivedBy}.`, kind: "ride" })
      },
      cancelDelivery: (id) => {
        const d = get().deliveries.find((x) => x.id === id)
        get().updateDelivery(id, { status: "cancelled" })
        get().addDeliveryEvent(id, { text: "Cancelled by Admin", kind: "cancel" })
        if (d) set((s) => ({ staff: s.staff.map((x) => (x.id === d.staffId && x.status === "on_delivery" ? { ...x, status: "available" } : x)) }))
      },

      upsertPost: (p) => set((s) => ({ posts: s.posts.some((x) => x.id === p.id) ? s.posts.map((x) => (x.id === p.id ? p : x)) : [p, ...s.posts] })),
      deletePost: (id) => set((s) => ({ posts: s.posts.filter((p) => p.id !== id) })),
      sharePost: (id) =>
        set((s) => ({
          posts: s.posts.map((p) => {
            if (p.id !== id) return p
            const shares = p.platforms.map((pl) => ({ platform: pl, status: "shared" as const, at: nowIso(), reach: 0 }))
            return { ...p, status: "published", shares: [...p.shares.filter((x) => !p.platforms.includes(x.platform)), ...shares] }
          }),
        })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      notify: (n) => set((s) => ({ notifications: [{ ...n, id: uid("n"), at: nowIso(), read: false }, ...s.notifications].slice(0, 200) })),
      markAllRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

      addToCart: (item) =>
        set((s) => {
          const ex = s.cart.find((c) => c.productId === item.productId)
          if (ex) return { cart: s.cart.map((c) => (c.productId === item.productId ? { ...c, ...item, qty: item.qty } : c)) }
          return { cart: [...s.cart, item] }
        }),
      updateCartItem: (productId, patch) => set((s) => ({ cart: s.cart.map((c) => (c.productId === productId ? { ...c, ...patch } : c)) })),
      removeFromCart: (productId) => set((s) => ({ cart: s.cart.filter((c) => c.productId !== productId) })),
      clearCart: () => set({ cart: [] }),

      loginAdmin: (phone) => set({ adminSession: { phone, name: "Admin" } }),
      logoutAdmin: () => set({ adminSession: null, editMode: false }),
      loginStaff: (staffId) => set({ staffSession: { staffId } }),
      logoutStaff: () => set({ staffSession: null }),
      setEditMode: (v) => set({ editMode: v }),
      resetDemo: () => set({ ...seedState() }),
    }),
    {
      name: "optotech-demo-v1",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
)

// Keep several open tabs (public site / admin / staff phone) in sync.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === "optotech-demo-v1") useApp.persist.rehydrate()
  })
}

export const useContent = (page: string) => {
  const content = useApp((s) => s.content)
  return (key: string) => content[`${page}.${key}`] ?? CONTENT_DEFAULTS[`${page}.${key}`] ?? ""
}
