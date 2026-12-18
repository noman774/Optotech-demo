import { estimateRoute } from "@/lib/geo"
import type { BusinessSettings, Client, Delivery, Notification, Post, Quote, Staff } from "@/lib/types"
import { IMG, VIDEO } from "./media"
import { placeById } from "./places"

const now = Date.now()
const ago = (h: number) => new Date(now - h * 3600_000).toISOString()
const ahead = (h: number) => new Date(now + h * 3600_000).toISOString()

export const SEED_SETTINGS: BusinessSettings = {
  companyName: "OptoTech Cables (Pvt.) Ltd.",
  tagline: "Optical fibre cable manufacturer & turnkey solution provider",
  email: "info@optotechcables.com",
  phone: "+92 334 0525724",
  whatsapp: "+92 331 8588509",
  leadEmail: "sales@optotechcables.com",
  address: "Plot No. 60-64, Special Economic Zone (SEZ), Zone-A, Hattar, Khyber Pakhtunkhwa, Pakistan",
  hours: "Mon – Sat, 8:30 am – 5:30 pm",
  mapLat: 33.8806,
  mapLng: 72.853,
  socials: {
    facebook: "https://facebook.com/optotechcables",
    instagram: "https://instagram.com/optotechcables",
    linkedin: "https://linkedin.com/company/optotechcables",
    youtube: "https://youtube.com/@optotechcables",
  },
  integrations: {
    whatsappToken: "",
    whatsappPhoneId: "",
    facebookToken: "",
    instagramToken: "",
    linkedinToken: "",
    youtubeKey: "",
    googleMapsKey: "",
  },
}

export const SEED_CLIENTS: Client[] = [
  { id: "cl-1", name: "Imran Siddiqui", company: "NetStream ISP", phone: "+92 300 4123456", email: "imran@netstream.pk", city: "Lahore", address: "Block G1, Johar Town, Lahore", type: "ISP", createdAt: ago(2), source: "website" },
  { id: "cl-2", name: "Ayesha Raza", company: "Raza Telecom Contractors", phone: "+92 321 5550192", email: "ayesha@razatel.pk", city: "Islamabad", address: "I-9/2 Industrial Area, Islamabad", type: "Contractor", createdAt: ago(20), source: "website" },
  { id: "cl-3", name: "Bilal Khan", company: "Frontier Power Co.", phone: "+92 333 9112233", email: "bilal.khan@frontierpower.pk", city: "Peshawar", address: "Phase 5, Hayatabad, Peshawar", type: "Utility", createdAt: ago(48), source: "manual", notes: "Prefers calls after 2 pm." },
  { id: "cl-4", name: "Sana Malik", company: "FiberLink Networks", phone: "+92 345 7788990", email: "sana@fiberlink.pk", city: "Faisalabad", address: "Susan Road, Faisalabad", type: "ISP", createdAt: ago(70), source: "website" },
  { id: "cl-5", name: "Usman Tariq", company: "Tariq Builders", phone: "+92 301 2233445", email: "usman@tariqbuilders.com", city: "Lahore", address: "Sector C, DHA Phase 6, Lahore", type: "Real estate", createdAt: ago(120), source: "website" },
  { id: "cl-6", name: "Hamza Qureshi", company: "Qureshi Electricals", phone: "+92 312 9988776", email: "hamza@qelectricals.pk", city: "Multan", address: "Multan Cantt", type: "Distributor", createdAt: ago(200), source: "manual" },
  { id: "cl-7", name: "Zainab Ahmed", company: "SkyNet Broadband", phone: "+92 334 1122334", email: "zainab@skynet.net.pk", city: "Rawalpindi", address: "Saddar, Rawalpindi", type: "ISP", createdAt: ago(260), source: "website" },
  { id: "cl-8", name: "Farhan Ali", company: "Metro EPC", phone: "+92 322 4455667", email: "farhan@metroepc.pk", city: "Karachi", address: "Korangi Industrial Area, Karachi", type: "EPC", createdAt: ago(340), source: "website" },
]

export const SEED_QUOTES: Quote[] = [
  { id: "RFQ-1048", clientId: "cl-1", status: "new", createdAt: ago(2), whatsappSent: true, source: "website", deliveryCity: "Lahore", requiredBy: ahead(24 * 10), message: "Need for Phase-2 rollout in Johar Town. Please share lead time.", items: [{ productId: "prd-015", qty: 40, unit: "km" }, { productId: "prd-018", qty: 6, unit: "km", variant: "12F" }, { productId: "prd-041", qty: 120, unit: "pcs" }] },
  { id: "RFQ-1047", clientId: "cl-2", status: "contacted", createdAt: ago(20), whatsappSent: true, source: "website", deliveryCity: "Islamabad", items: [{ productId: "prd-008", qty: 12, unit: "km", variant: "24F" }, { productId: "prd-046", qty: 300, unit: "pcs" }] },
  { id: "RFQ-1046", clientId: "cl-3", status: "quoted", createdAt: ago(48), whatsappSent: true, source: "manual", deliveryCity: "Peshawar", message: "132 kV line, 280 m spans.", items: [{ productId: "prd-010", qty: 25, unit: "km", variant: "96F" }, { productId: "prd-012", qty: 4, unit: "km" }] },
  { id: "RFQ-1045", clientId: "cl-4", status: "won", createdAt: ago(70), whatsappSent: true, source: "website", deliveryCity: "Faisalabad", items: [{ productId: "prd-001", qty: 18, unit: "km", variant: "48F" }, { productId: "prd-038", qty: 10, unit: "pcs" }] },
  { id: "RFQ-1044", clientId: "cl-5", status: "won", createdAt: ago(120), whatsappSent: true, source: "website", deliveryCity: "Lahore", items: [{ productId: "prd-016", qty: 8, unit: "drum" }, { productId: "prd-041", qty: 40, unit: "pcs" }, { productId: "prd-035", qty: 20, unit: "pcs" }] },
  { id: "RFQ-1043", clientId: "cl-6", status: "lost", createdAt: ago(200), whatsappSent: true, source: "manual", deliveryCity: "Multan", items: [{ productId: "prd-030", qty: 500, unit: "pcs" }] },
  { id: "RFQ-1042", clientId: "cl-7", status: "quoted", createdAt: ago(260), whatsappSent: true, source: "website", deliveryCity: "Rawalpindi", items: [{ productId: "prd-011", qty: 30, unit: "km", variant: "12F" }, { productId: "prd-036", qty: 12, unit: "pcs" }] },
  { id: "RFQ-1041", clientId: "cl-8", status: "contacted", createdAt: ago(340), whatsappSent: true, source: "website", deliveryCity: "Karachi", items: [{ productId: "prd-025", qty: 6, unit: "pcs" }, { productId: "prd-027", qty: 200, unit: "pcs" }] },
]

const avatar = (n: number) => `https://i.pravatar.cc/160?img=${n}`

export const SEED_STAFF: Staff[] = [
  { id: "st-1", name: "Waqas Ahmed", phone: "+92 300 1112233", cnic: "17301-1234567-1", role: "Driver", vehicle: "Hino 300 truck", vehicleNo: "LES-4521", status: "on_delivery", joinedAt: ago(24 * 400), city: "Lahore", address: "Township, Lahore", emergencyContact: "+92 300 7654321", rating: 4.8, avatar: avatar(12), base: placeById("p-warehouse") },
  { id: "st-2", name: "Asif Mehmood", phone: "+92 301 2223344", cnic: "13101-7654321-3", role: "Delivery Officer", vehicle: "Suzuki Ravi pickup", vehicleNo: "HRP-882", status: "available", joinedAt: ago(24 * 300), city: "Hattar", address: "Haripur", emergencyContact: "+92 301 1239876", rating: 4.6, avatar: avatar(14), base: placeById("p-factory") },
  { id: "st-3", name: "Kamran Shah", phone: "+92 302 3334455", cnic: "37405-2223334-5", role: "Driver", vehicle: "Isuzu NPR truck", vehicleNo: "RIM-3390", status: "available", joinedAt: ago(24 * 220), city: "Islamabad", address: "G-11, Islamabad", emergencyContact: "+92 302 4445566", rating: 4.9, avatar: avatar(15), base: placeById("p-office") },
  { id: "st-4", name: "Naveed Iqbal", phone: "+92 303 4445566", cnic: "35202-9988776-7", role: "Rider", vehicle: "Honda CD-70", vehicleNo: "LEB-19-7781", status: "available", joinedAt: ago(24 * 150), city: "Lahore", address: "Model Town, Lahore", emergencyContact: "+92 303 6677889", rating: 4.5, avatar: avatar(33), base: placeById("p-model") },
  { id: "st-5", name: "Shahid Hussain", phone: "+92 304 5556677", cnic: "13302-5566778-9", role: "Driver", vehicle: "Hino 500 truck", vehicleNo: "HRP-1204", status: "off_duty", joinedAt: ago(24 * 700), city: "Hattar", address: "Taxila", emergencyContact: "+92 304 8899001", rating: 4.7, avatar: avatar(52), base: placeById("p-factory") },
]

function delivery(d: Omit<Delivery, "route" | "events"> & { events?: Delivery["events"] }): Delivery {
  return { ...d, route: estimateRoute(d.pickup, d.dropoff), events: d.events ?? [{ at: ago(30), text: "Delivery scheduled by Admin", kind: "info" }] }
}

export const SEED_DELIVERIES: Delivery[] = [
  delivery({ id: "DLV-305", quoteId: "RFQ-1044", clientId: "cl-5", staffId: "st-1", pickup: placeById("p-warehouse"), dropoff: placeById("p-dha6"), scheduledAt: ago(0.5), contactName: "Usman Tariq", contactPhone: "+92 301 2233445", items: "8 drums GJXH bow-type drop, 40 FAT boxes, 20 ATB sockets", status: "in_progress", startedAt: new Date(now - 4 * 60_000).toISOString(), simSeconds: 1200, events: [{ at: ago(26), text: "Delivery scheduled by Admin", kind: "info" }, { at: ago(26), text: "WhatsApp sent to Waqas Ahmed", kind: "notify" }, { at: new Date(now - 4 * 60_000).toISOString(), text: "Ride started by Waqas Ahmed", kind: "start" }] }),
  delivery({ id: "DLV-306", quoteId: "RFQ-1045", clientId: "cl-4", staffId: "st-2", pickup: placeById("p-factory"), dropoff: placeById("p-faisalabad"), scheduledAt: ahead(3), contactName: "Sana Malik", contactPhone: "+92 345 7788990", items: "18 km GYTA 48F (9 drums), 10 joint closures", status: "scheduled", simSeconds: 240 }),
  delivery({ id: "DLV-307", clientId: "cl-2", staffId: "st-3", pickup: placeById("p-factory"), dropoff: placeById("p-isb-i9"), scheduledAt: ahead(20), contactName: "Ayesha Raza", contactPhone: "+92 321 5550192", items: "12 km ADSS 24F, 300 tension clamps", status: "scheduled", simSeconds: 240 }),
  delivery({ id: "DLV-308", clientId: "cl-1", staffId: "st-2", pickup: placeById("p-factory"), dropoff: placeById("p-taxila"), scheduledAt: ahead(28), contactName: "Imran Siddiqui", contactPhone: "+92 300 4123456", items: "Sample drums: 2 km figure-8 12F", status: "scheduled", simSeconds: 240 }),
  delivery({ id: "DLV-301", clientId: "cl-7", staffId: "st-3", pickup: placeById("p-factory"), dropoff: placeById("p-rwp"), scheduledAt: ago(50), contactName: "Zainab Ahmed", contactPhone: "+92 334 1122334", items: "30 km Mini ADSS 12F", status: "completed", startedAt: ago(50), completedAt: ago(48), simSeconds: 240, events: [{ at: ago(52), text: "Delivery scheduled by Admin", kind: "info" }, { at: ago(50), text: "Ride started", kind: "start" }, { at: ago(48), text: "Delivered — received by Zainab Ahmed", kind: "complete" }] }),
  delivery({ id: "DLV-302", clientId: "cl-3", staffId: "st-2", pickup: placeById("p-factory"), dropoff: placeById("p-peshawar"), scheduledAt: ago(96), contactName: "Bilal Khan", contactPhone: "+92 333 9112233", items: "4 km OPGW 24F", status: "completed", startedAt: ago(96), completedAt: ago(93), simSeconds: 240 }),
  delivery({ id: "DLV-303", clientId: "cl-6", staffId: "st-1", pickup: placeById("p-warehouse"), dropoff: placeById("p-sheikhupura"), scheduledAt: ago(140), contactName: "Hamza Qureshi", contactPhone: "+92 312 9988776", items: "500 patch cords SC/APC", status: "completed", startedAt: ago(140), completedAt: ago(139), simSeconds: 240 }),
  delivery({ id: "DLV-304", clientId: "cl-4", staffId: "st-4", pickup: placeById("p-warehouse"), dropoff: placeById("p-johar"), scheduledAt: ago(30), contactName: "Sana Malik", contactPhone: "+92 345 7788990", items: "Splice sleeves x 20 boxes", status: "completed", startedAt: ago(30), completedAt: ago(29), simSeconds: 240 }),
]

export const SEED_POSTS: Post[] = [
  { id: "post-1", title: "New Micro Air-Blown Cable line is live", caption: "Our new micro air-blown cable line at Hattar SEZ is now in full production — up to 288 fibres in a 6.5 mm cable. Built for dense city FTTH backbones. #FTTH #FiberOptic #MadeInPakistan", mediaType: "image", mediaUrl: IMG.factory2, tags: ["Product launch"], platforms: ["facebook", "instagram", "linkedin"], shares: [{ platform: "facebook", status: "shared", at: ago(30), reach: 4200 }, { platform: "instagram", status: "shared", at: ago(30), reach: 2900 }, { platform: "linkedin", status: "shared", at: ago(30), reach: 6100 }], status: "published", showOnWebsite: true, createdAt: ago(30) },
  { id: "post-2", title: "Factory tour: from preform to drum", caption: "Two minutes inside our extrusion, stranding and testing lines. Every drum is OTDR-tested before dispatch.", mediaType: "video", mediaUrl: VIDEO.factory, tags: ["Factory"], platforms: ["youtube", "facebook", "linkedin"], shares: [{ platform: "youtube", status: "shared", at: ago(80), reach: 12800 }, { platform: "facebook", status: "shared", at: ago(80), reach: 5400 }, { platform: "linkedin", status: "shared", at: ago(80), reach: 3800 }], status: "published", showOnWebsite: true, createdAt: ago(80) },
  { id: "post-3", title: "40,000 homes connected in Lahore", caption: "Proud to supply feeder, drop cable and FAT boxes for one of Lahore's largest FTTH rollouts this year.", mediaType: "image", mediaUrl: IMG.cityNight, tags: ["Project"], platforms: ["linkedin", "facebook"], shares: [{ platform: "linkedin", status: "shared", at: ago(150), reach: 9100 }, { platform: "facebook", status: "shared", at: ago(150), reach: 3300 }], status: "published", showOnWebsite: true, createdAt: ago(150) },
  { id: "post-4", title: "Meet us at ITCN Asia 2027", caption: "Visit the OptoTech stand at ITCN Asia, Karachi Expo Centre. Live cable cross-section demos and FTTH kits on display.", mediaType: "image", mediaUrl: IMG.meeting, tags: ["Event"], platforms: ["facebook", "instagram", "linkedin"], shares: [], status: "scheduled", scheduledAt: ahead(72), showOnWebsite: true, createdAt: ago(5) },
  { id: "post-5", title: "ISO 9001:2015 re-certification", caption: "Our quality management system has been re-certified to ISO 9001:2015 — full traceability from raw material to finished drum.", mediaType: "image", mediaUrl: IMG.factoryEngineers, tags: ["Quality"], platforms: ["linkedin", "instagram"], shares: [{ platform: "linkedin", status: "shared", at: ago(400), reach: 5200 }, { platform: "instagram", status: "failed", at: ago(400) }], status: "published", showOnWebsite: true, createdAt: ago(400) },
  { id: "post-6", title: "How to choose ADSS span rating", caption: "100 m, 200 m or 300 m? A quick guide to picking the right ADSS cable for your pole route.", mediaType: "image", mediaUrl: IMG.powerLines, tags: ["Guide"], platforms: [], shares: [], status: "draft", showOnWebsite: false, createdAt: ago(1) },
]

export const SEED_NOTIFICATIONS: Notification[] = [
  { id: "n-1", channel: "whatsapp", to: SEED_SETTINGS.whatsapp, toName: "OptoTech Business", title: "New quote request RFQ-1048", body: "New quote from Imran Siddiqui (NetStream ISP), +92 300 4123456 — 3 items. Delivery: Lahore.", at: ago(2), kind: "lead", read: false },
  { id: "n-2", channel: "whatsapp", to: SEED_STAFF[0].phone, toName: "Waqas Ahmed", title: "New delivery DLV-305", body: "Pickup: OptoTech Lahore Depot → Drop: DHA Phase 6. Contact Usman Tariq +92 301 2233445.", at: ago(26), kind: "dispatch", read: true },
  { id: "n-3", channel: "whatsapp", to: SEED_SETTINGS.whatsapp, toName: "OptoTech Business", title: "Ride started DLV-305", body: "Waqas Ahmed started the ride for DLV-305 (Lahore Depot → DHA Phase 6). Track live in dashboard.", at: new Date(now - 4 * 60_000).toISOString(), kind: "ride", read: false },
  { id: "n-4", channel: "whatsapp", to: SEED_SETTINGS.whatsapp, toName: "OptoTech Business", title: "New quote request RFQ-1047", body: "New quote from Ayesha Raza (Raza Telecom Contractors) — 2 items. Delivery: Islamabad.", at: ago(20), kind: "lead", read: true },
]
