import { IMG } from "./media"

export interface CaseStudy {
  id: string
  title: string
  client: string
  market: "Telecom" | "ISP / FTTH" | "Power" | "Enterprise" | "Government"
  location: string
  km: string
  year: string
  image: string
  summary: string
  scope: string[]
  products: string[]
  results: { label: string; value: string }[]
  lat: number
  lng: number
}

export const MARKETS = ["Telecom", "ISP / FTTH", "Power", "Enterprise", "Government"] as const

export const CASE_STUDIES: CaseStudy[] = [
  { id: "cs-1", title: "Northern backbone ring upgrade", client: "Tier-1 telecom operator", market: "Telecom", location: "Islamabad – Abbottabad – Mansehra", km: "420 km", year: "2025", image: IMG.tower, summary: "A 96-fibre direct-buried and aerial ring replacing an ageing microwave route through hilly terrain.", scope: ["Route survey", "GYTA53 direct-buried cable", "ADSS 200 m spans on hill sections", "Jointing & OTDR certification"], products: ["GYTA53-96F", "ADSS-48F-200", "JC-D-144"], results: [{ label: "Fibre delivered", value: "420 km" }, { label: "Delivery", value: "9 weeks" }, { label: "Avg. loss", value: "0.21 dB/km" }], lat: 34.1688, lng: 73.2215 },
  { id: "cs-2", title: "City-wide FTTH roll-out — 40,000 homes", client: "Regional ISP", market: "ISP / FTTH", location: "Lahore", km: "1,800 km", year: "2025", image: IMG.cityNight, summary: "Feeder, distribution and drop cable plus FAT boxes for a 40,000-home GPON network across six housing societies.", scope: ["Network design support", "Figure-8 feeder cable", "Self-supporting bow-type drops", "FAT & splitter supply"], products: ["GYXTC8S-12F", "GJYXCH-1F", "FAT-16-IP65", "PLC-1X8-SCA"], results: [{ label: "Homes passed", value: "40,000" }, { label: "Drop cable", value: "1,500 km" }, { label: "Install speed", value: "+35%" }], lat: 31.4697, lng: 74.2728 },
  { id: "cs-3", title: "Grid SCADA fibre on 132 kV lines", client: "Power distribution company", market: "Power", location: "Multan region", km: "260 km", year: "2024", image: IMG.powerLines, summary: "ADSS and OPGW installed on live transmission lines to connect grid stations for SCADA and protection signalling.", scope: ["ADSS AT-sheath 300 m spans", "OPGW for new lines", "Live-line installation support"], products: ["ADSS-96F-300", "OPGW-24F", "TC-ADSS-100"], results: [{ label: "Grid stations", value: "18" }, { label: "Outages", value: "0" }, { label: "Spans", value: "Up to 300 m" }], lat: 30.1798, lng: 71.4245 },
  { id: "cs-4", title: "Campus data-centre interconnect", client: "Private university", market: "Enterprise", location: "Islamabad", km: "35 km", year: "2024", image: IMG.dataCenter, summary: "Pre-terminated MPO trunks and armoured indoor cable linking a new tier-III data centre with 22 campus buildings.", scope: ["Campus duct cable", "MPO trunks", "ODF & patching"], products: ["GYFTY-48F", "MPO-24F-OM4", "ODF-24-SC"], results: [{ label: "Buildings", value: "22" }, { label: "Links", value: "100G ready" }, { label: "Go-live", value: "6 weeks" }], lat: 33.7104, lng: 73.0573 },
  { id: "cs-5", title: "Safe City surveillance network", client: "Provincial government project", market: "Government", location: "Peshawar", km: "310 km", year: "2023", image: IMG.lahore, summary: "Armoured duct and aerial fibre connecting 900+ cameras to a central command centre.", scope: ["GYTS armoured cable", "Pole hardware", "Termination at 900+ sites"], products: ["GYTS-48F", "HK-POLE-KIT", "ATB-1-SCA"], results: [{ label: "Camera sites", value: "900+" }, { label: "Fibre", value: "310 km" }, { label: "Uptime", value: "99.9%" }], lat: 33.9907, lng: 71.4560 },
  { id: "cs-6", title: "Industrial estate FTTx", client: "Special economic zone developer", market: "ISP / FTTH", location: "Hattar SEZ", km: "90 km", year: "2023", image: IMG.factory, summary: "Dark-fibre backbone and business drops for 120 factories, delivered from our own plant next door.", scope: ["Micro air-blown backbone", "Business drops", "Maintenance contract"], products: ["GCYFY-72F", "GJYXCH-2F"], results: [{ label: "Factories", value: "120" }, { label: "Lead time", value: "5 days" }], lat: 33.8806, lng: 72.853 },
]

// From the logos on optotechcables.com — rendered as wordmarks until real logo files are supplied.
export const CLIENT_LOGOS = ["PTCL", "Mobilink", "Telenor", "Huawei", "ZTE", "Torsen"]
