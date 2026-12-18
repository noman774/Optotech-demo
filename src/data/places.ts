import type { Place } from "@/lib/types"

/**
 * Demo stand-in for Google Places Autocomplete.
 * In production this list is replaced by live Google Places API results.
 */
export const PLACES: Place[] = [
  { id: "p-factory", name: "OptoTech Factory", address: "Plot 60-64, Special Economic Zone, Zone-A, Hattar", lat: 33.8806, lng: 72.8530 },
  { id: "p-haripur", name: "Haripur City", address: "Main Bazaar Road, Haripur", lat: 33.9946, lng: 72.9340 },
  { id: "p-taxila", name: "Taxila Cantt", address: "GT Road, Taxila", lat: 33.7463, lng: 72.8397 },
  { id: "p-wah", name: "Wah Cantt", address: "Lalarukh, Wah Cantt", lat: 33.7715, lng: 72.7510 },
  { id: "p-abbottabad", name: "Abbottabad", address: "Mansehra Road, Abbottabad", lat: 34.1688, lng: 73.2215 },
  { id: "p-warehouse", name: "OptoTech Lahore Depot", address: "Kot Lakhpat Industrial Area, Lahore", lat: 31.4697, lng: 74.3297 },
  { id: "p-office", name: "OptoTech Islamabad Office", address: "Jinnah Avenue, Blue Area, Islamabad", lat: 33.7130, lng: 73.0610 },
  { id: "p-dha6", name: "DHA Phase 6", address: "Sector C, DHA Phase 6, Lahore", lat: 31.4730, lng: 74.4560 },
  { id: "p-johar", name: "Johar Town", address: "Block G1, Johar Town, Lahore", lat: 31.4697, lng: 74.2728 },
  { id: "p-bahria", name: "Bahria Town", address: "Sector C, Bahria Town, Lahore", lat: 31.3667, lng: 74.1847 },
  { id: "p-model", name: "Model Town", address: "Model Town Link Road, Lahore", lat: 31.4834, lng: 74.3266 },
  { id: "p-thokar", name: "Thokar Niaz Baig", address: "Multan Road, Thokar Niaz Baig, Lahore", lat: 31.4700, lng: 74.2400 },
  { id: "p-shahdara", name: "Shahdara", address: "GT Road, Shahdara, Lahore", lat: 31.6150, lng: 74.2850 },
  { id: "p-sheikhupura", name: "Sheikhupura Industrial Zone", address: "Lahore–Sheikhupura Road, Sheikhupura", lat: 31.7131, lng: 73.9783 },
  { id: "p-kasur", name: "Kasur City", address: "Ferozepur Road, Kasur", lat: 31.1187, lng: 74.4507 },
  { id: "p-gujranwala", name: "Gujranwala GT Road", address: "GT Road, Gujranwala", lat: 32.1877, lng: 74.1945 },
  { id: "p-sialkot", name: "Sialkot Cantt", address: "Paris Road, Sialkot", lat: 32.4945, lng: 74.5229 },
  { id: "p-faisalabad", name: "Faisalabad Susan Road", address: "Susan Road, Madina Town, Faisalabad", lat: 31.4187, lng: 73.0791 },
  { id: "p-okara", name: "Okara Bypass", address: "GT Road, Okara", lat: 30.8138, lng: 73.4534 },
  { id: "p-sargodha", name: "Sargodha University Road", address: "University Road, Sargodha", lat: 32.0836, lng: 72.6711 },
  { id: "p-multan", name: "Multan Cantt", address: "Multan Cantonment, Multan", lat: 30.1798, lng: 71.4245 },
  { id: "p-bahawalpur", name: "Bahawalpur Model Town", address: "Model Town A, Bahawalpur", lat: 29.3956, lng: 71.6836 },
  { id: "p-isb-blue", name: "Blue Area Islamabad", address: "Jinnah Avenue, Blue Area, Islamabad", lat: 33.7104, lng: 73.0573 },
  { id: "p-isb-i9", name: "I-9 Industrial Area", address: "I-9/2 Industrial Area, Islamabad", lat: 33.6563, lng: 73.0438 },
  { id: "p-rwp", name: "Rawalpindi Saddar", address: "Saddar, Rawalpindi", lat: 33.5973, lng: 73.0479 },
  { id: "p-peshawar", name: "Hayatabad Peshawar", address: "Phase 5, Hayatabad, Peshawar", lat: 33.9907, lng: 71.4560 },
  { id: "p-khi-site", name: "SITE Area Karachi", address: "SITE Industrial Area, Karachi", lat: 24.8930, lng: 66.9900 },
  { id: "p-khi-korangi", name: "Korangi Industrial Area", address: "Korangi Industrial Area, Karachi", lat: 24.8340, lng: 67.1290 },
]

export function searchPlaces(q: string): Place[] {
  const s = q.trim().toLowerCase()
  if (!s) return PLACES.slice(0, 8)
  return PLACES.filter((p) => `${p.name} ${p.address}`.toLowerCase().includes(s)).slice(0, 8)
}

export const placeById = (id: string) => PLACES.find((p) => p.id === id)!
