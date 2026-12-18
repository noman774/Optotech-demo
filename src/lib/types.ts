export type ID = string

export type Unit = "km" | "m" | "drum" | "pcs" | "box"

export interface CableLayer {
  name: string
  color: string
  description: string
}

export interface Category {
  id: ID
  slug: string
  name: string
  short: string
  description: string
  icon: string
  image: string
  accent: string
}

export interface Product {
  id: ID
  slug: string
  name: string
  code: string
  categoryId: ID
  tagline: string
  description: string
  image?: string
  gallery: string[]
  visual: "cable" | "photo"
  layers: CableLayer[]
  specs: { label: string; value: string }[]
  highlights: { label: string; value: string }[]
  features: string[]
  applications: string[]
  fiberCounts?: string[]
  units: Unit[]
  featured?: boolean
  isNew?: boolean
  status: "active" | "draft"
  video?: string
}

export interface CartItem {
  productId: ID
  qty: number
  unit: Unit
  variant?: string
  note?: string
}

export type QuoteStatus = "new" | "contacted" | "quoted" | "won" | "lost"

export interface Quote {
  id: ID
  clientId: ID
  items: CartItem[]
  status: QuoteStatus
  createdAt: string
  message?: string
  deliveryCity?: string
  requiredBy?: string
  whatsappSent: boolean
  source: "website" | "manual" | "whatsapp"
}

export interface Client {
  id: ID
  name: string
  company: string
  phone: string
  email: string
  city: string
  address: string
  type: string
  createdAt: string
  notes?: string
  source: "website" | "manual"
}

export type StaffStatus = "available" | "on_delivery" | "off_duty"

export interface Staff {
  id: ID
  name: string
  phone: string
  cnic: string
  role: string
  vehicle: string
  vehicleNo: string
  status: StaffStatus
  joinedAt: string
  city: string
  address: string
  emergencyContact: string
  rating: number
  avatar?: string
  base: Place
}

export interface Place {
  id?: string
  name: string
  address: string
  lat: number
  lng: number
}

export interface RouteInfo {
  coords: [number, number][]
  distanceKm: number
  durationMin: number
  source: "osrm" | "estimate"
}

export type DeliveryStatus = "scheduled" | "in_progress" | "completed" | "cancelled"

export interface DeliveryEvent {
  at: string
  text: string
  kind: "info" | "start" | "pickup" | "complete" | "notify" | "cancel"
}

export interface Delivery {
  id: ID
  quoteId?: ID
  clientId?: ID
  staffId: ID
  pickup: Place
  dropoff: Place
  scheduledAt: string
  contactName: string
  contactPhone: string
  items: string
  notes?: string
  status: DeliveryStatus
  route: RouteInfo
  startedAt?: string
  pickedUpAt?: string
  completedAt?: string
  simSeconds: number
  events: DeliveryEvent[]
}

export type Platform = "facebook" | "instagram" | "linkedin" | "youtube"

export interface PostShare {
  platform: Platform
  status: "shared" | "failed" | "pending"
  at: string
  reach?: number
}

export interface Post {
  id: ID
  title: string
  caption: string
  mediaType: "image" | "video"
  mediaUrl: string
  tags: string[]
  platforms: Platform[]
  shares: PostShare[]
  status: "published" | "draft" | "scheduled"
  showOnWebsite: boolean
  createdAt: string
  scheduledAt?: string
}

export interface BusinessSettings {
  companyName: string
  tagline: string
  email: string
  phone: string
  whatsapp: string
  leadEmail: string
  address: string
  hours: string
  mapLat: number
  mapLng: number
  socials: { facebook: string; instagram: string; linkedin: string; youtube: string }
  integrations: {
    whatsappToken: string
    whatsappPhoneId: string
    facebookToken: string
    instagramToken: string
    linkedinToken: string
    youtubeKey: string
    googleMapsKey: string
  }
}

export interface Notification {
  id: ID
  channel: "whatsapp" | "email" | "system"
  to: string
  toName: string
  title: string
  body: string
  at: string
  kind: "lead" | "dispatch" | "ride" | "post" | "system"
  read: boolean
}
