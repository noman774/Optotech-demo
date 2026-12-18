import { IMG, VIDEO } from "./media"

export type FieldType = "text" | "textarea" | "image" | "video"

export interface ContentField {
  key: string
  label: string
  type: FieldType
  default: string
}

export interface ContentSection {
  id: string
  name: string
  description?: string
  fields: ContentField[]
}

export interface ContentPage {
  id: string
  name: string
  path: string
  sections: ContentSection[]
}

const t = (key: string, label: string, def: string): ContentField => ({ key, label, type: "text", default: def })
const ta = (key: string, label: string, def: string): ContentField => ({ key, label, type: "textarea", default: def })
const img = (key: string, label: string, def: string): ContentField => ({ key, label, type: "image", default: def })
const vid = (key: string, label: string, def: string): ContentField => ({ key, label, type: "video", default: def })

const hero = (eyebrow: string, title: string, subtitle: string, video: string, poster: string): ContentSection => ({
  id: "hero",
  name: "Hero (video background)",
  description: "Top banner of the page with background video.",
  fields: [t("eyebrow", "Small label", eyebrow), t("title", "Headline", title), ta("subtitle", "Sub-headline", subtitle), vid("video", "Background video", video), img("poster", "Fallback image", poster)],
})

export const CONTENT_PAGES: ContentPage[] = [
  {
    id: "home",
    name: "Home",
    path: "/",
    sections: [
      hero("Pakistan's optical fibre manufacturer", "Engineering the light that connects Pakistan", "From the Hattar Special Economic Zone to every last mile — OptoTech designs and manufactures ISO 9001:2015 certified optical fibre cables for telecom operators, ISPs and utilities.", VIDEO.fiber, IMG.fiberGlow),
      {
        id: "stats",
        name: "Headline numbers",
        fields: [t("s1v", "Stat 1 value", "50+"), t("s1l", "Stat 1 label", "Cable & FTTx products"), t("s2v", "Stat 2 value", "12,000"), t("s2l", "Stat 2 label", "km of fibre delivered"), t("s3v", "Stat 3 value", "350+"), t("s3l", "Stat 3 label", "ISP & telecom clients"), t("s4v", "Stat 4 value", "100%"), t("s4l", "Stat 4 label", "Drums OTDR-tested")],
      },
      {
        id: "categories",
        name: "Product categories intro",
        fields: [t("eyebrow", "Small label", "Product portfolio"), t("title", "Headline", "Every cable your network needs"), ta("subtitle", "Text", "Seven product families, one manufacturer. Pick a category to explore specs, compare and add to your quote.")],
      },
      {
        id: "anatomy",
        name: "Interactive cable anatomy",
        fields: [t("eyebrow", "Small label", "Inside an OptoTech cable"), t("title", "Headline", "Engineered layer by layer"), ta("subtitle", "Text", "Hover or tap each layer to see what it does. Every material is sourced, tested and traceable from raw material to finished drum.")],
      },
      {
        id: "why",
        name: "Why OptoTech",
        fields: [
          t("eyebrow", "Small label", "Why OptoTech"), t("title", "Headline", "Built in Pakistan. Tested like it's going to space."),
          t("f1t", "Point 1 title", "Local manufacturing"), ta("f1d", "Point 1 text", "Short lead times from our Hattar SEZ plant — no import delays, no currency surprises."),
          t("f2t", "Point 2 title", "ISO 9001:2015 quality"), ta("f2d", "Point 2 text", "Full traceability from preform to drum. Every drum ships with its OTDR report."),
          t("f3t", "Point 3 title", "Custom builds"), ta("f3d", "Point 3 text", "Fibre counts, sheath colours, printing and drum lengths made to your project spec."),
          t("f4t", "Point 4 title", "Turnkey support"), ta("f4d", "Point 4 text", "Laying, jointing, termination and network characterisation by our own field teams."),
          img("image", "Side image", IMG.factoryEngineers),
        ],
      },
      {
        id: "process",
        name: "Manufacturing process",
        fields: [t("eyebrow", "Small label", "From glass to drum"), t("title", "Headline", "How an OptoTech cable is made"), img("img1", "Step 1 image", IMG.fiberStrands), img("img2", "Step 2 image", IMG.factory), img("img3", "Step 3 image", IMG.factory2), img("img4", "Step 4 image", IMG.reel), img("img5", "Step 5 image", IMG.woodSpools)],
      },
      {
        id: "video",
        name: "Factory film",
        fields: [t("title", "Headline", "See the factory in motion"), ta("subtitle", "Text", "Take a two-minute tour of our extrusion, stranding and testing lines."), vid("video", "Film video", VIDEO.factory), img("poster", "Poster image", IMG.factory)],
      },
      {
        id: "cta",
        name: "Bottom call to action",
        fields: [t("title", "Headline", "Planning a network? Let's spec it together."), ta("subtitle", "Text", "Build a quote with any mix of products. Our sales engineers reply the same working day — usually on WhatsApp."), img("image", "Background image", IMG.towerSunset)],
      },
    ],
  },
  {
    id: "about",
    name: "About Us",
    path: "/about",
    sections: [
      hero("About OptoTech", "A Pakistani manufacturer with a global standard", "OptoTech Cables is a leading optical fibre cable manufacturer and turnkey solution provider, focused on FTTH and GPON networks.", VIDEO.factoryStaff, IMG.factory),
      {
        id: "story",
        name: "Our story",
        fields: [t("title", "Headline", "Connecting Pakistan, one drum at a time"), ta("body", "Story text", "We started with a simple belief: Pakistan's digital future should be built on world-class cable made at home. Today our Hattar SEZ plant produces loose-tube, aerial, drop and indoor cables for the country's biggest operators and hundreds of regional ISPs."), ta("body2", "Story text 2", "Alongside cable, we supply duct-grade PE, steel wire, steel tape and telecom cabinets — and our field teams lay, joint, terminate and certify networks end to end."), img("image", "Image", IMG.factoryEngineers), img("image2", "Image 2", IMG.reel)],
      },
      {
        id: "mission",
        name: "Mission & vision",
        fields: [ta("mission", "Mission", "To be the leading optical fibre cable manufacturer and turnkey solution provider in the region."), ta("vision", "Vision", "To lead the way in enabling optical connectivity through state-of-the-art technology.")],
      },
      {
        id: "values",
        name: "Core values",
        fields: [t("v1", "Value 1", "Quality"), ta("v1d", "Value 1 text", "ISO 9001:2015 processes and 100% drum testing."), t("v2", "Value 2", "Innovation"), ta("v2d", "Value 2 text", "New designs like micro and air-blown cable for denser networks."), t("v3", "Value 3", "Integrity"), ta("v3d", "Value 3 text", "Honest specs, honest timelines, honest prices."), t("v4", "Value 4", "Teamwork"), ta("v4d", "Value 4 text", "Engineers, sales and dispatch working as one team for you.")],
      },
    ],
  },
  {
    id: "products",
    name: "Products",
    path: "/products",
    sections: [hero("Product catalogue", "Cables & FTTx components", "Browse 50 products across seven families. Filter, compare and add anything to your quote — no prices, no checkout, just a fast reply from our team.", VIDEO.fiber2, IMG.fiberRack)],
  },
  {
    id: "solutions",
    name: "Solutions",
    path: "/solutions",
    sections: [
      hero("Services & solutions", "From the OLT to the living room", "Products, design and field services for FTTH, backbone, utility and enterprise networks.", VIDEO.towerEngineers, IMG.lineman),
      {
        id: "ftth",
        name: "FTTH network diagram",
        fields: [t("title", "Headline", "One supplier for the whole FTTH chain"), ta("subtitle", "Text", "Tap any point on the network to see which OptoTech products fit there.")],
      },
      {
        id: "services",
        name: "Field services",
        fields: [t("s1", "Service 1", "OFC laying & jointing"), ta("s1d", "Service 1 text", "Trenching, duct, aerial stringing and fusion splicing by certified crews."), t("s2", "Service 2", "Termination & testing"), ta("s2d", "Service 2 text", "ODF and FAT termination with OTDR and power-meter certification."), t("s3", "Service 3", "Network characterisation"), ta("s3d", "Service 3 text", "CD/PMD and attenuation profiling for long-haul and DWDM-ready routes."), t("s4", "Service 4", "Network maintenance"), ta("s4d", "Service 4 text", "Fault location, emergency restoration and annual maintenance contracts."), img("image", "Services image", IMG.engineer)],
      },
    ],
  },
  {
    id: "projects",
    name: "Projects",
    path: "/projects",
    sections: [hero("Success stories", "Networks we've helped build", "Telecom backbones, city-wide FTTH and utility grids — delivered with OptoTech cable.", VIDEO.city, IMG.cityNight)],
  },
  {
    id: "quality",
    name: "Manufacturing & Quality",
    path: "/quality",
    sections: [
      hero("Manufacturing & quality", "Precision you can measure", "Every metre is extruded, stranded, sheathed and tested in-house at our Hattar SEZ facility.", VIDEO.machinery, IMG.factory2),
      {
        id: "facility",
        name: "Facility",
        fields: [t("title", "Headline", "Inside the Hattar plant"), ta("body", "Text", "Secondary coating, SZ stranding, sheathing and armouring lines — with an in-house lab for optical, mechanical and environmental testing."), img("i1", "Gallery image 1", IMG.factory), img("i2", "Gallery image 2", IMG.factoryEngineers), img("i3", "Gallery image 3", IMG.factory2), img("i4", "Gallery image 4", IMG.spools)],
      },
      {
        id: "tests",
        name: "Testing",
        fields: [t("title", "Headline", "Tests every drum must pass"), ta("subtitle", "Text", "Results are recorded against the drum number so you can trace any metre back to its raw materials.")],
      },
    ],
  },
  {
    id: "news",
    name: "News & Media",
    path: "/news",
    sections: [hero("Newsroom", "News, launches & site stories", "Updates from the factory floor, new products and projects across Pakistan.", VIDEO.network, IMG.dataCenter)],
  },
  {
    id: "contact",
    name: "Contact",
    path: "/contact",
    sections: [
      hero("Contact us", "Talk to a cable engineer", "Questions about specs, lead times or a project? We reply the same working day.", VIDEO.serverCables, IMG.network),
    ],
  },
  {
    id: "quote",
    name: "Quote Request",
    path: "/quote",
    sections: [
      {
        id: "success",
        name: "Thank-you message",
        fields: [t("title", "Headline", "Request received — thank you!"), ta("body", "Message", "Our admin team will contact you shortly on WhatsApp or phone with pricing and availability.")],
      },
    ],
  },
]

export const CONTENT_DEFAULTS: Record<string, string> = Object.fromEntries(
  CONTENT_PAGES.flatMap((p) => p.sections.flatMap((s) => s.fields.map((f) => [`${p.id}.${s.id}.${f.key}`, f.default]))),
)
