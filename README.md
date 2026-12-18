# OptoTech Cables — Website & Operations Demo

Interactive demo by GoDesign for OptoTech Cables: public website, admin dashboard and delivery staff app. All data is static and stored in the browser (localStorage).

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173/demo` for the role overview.

| Role | Login |
|---|---|
| Public site | none |
| Admin | phone `0300 0000000`, OTP `123456` |
| Staff | Asif Mehmood `0301 2223344`, OTP `123456` |

Open each role in its own tab — they share data live (a quote sent on the website appears in admin instantly; a ride started by staff alerts admin).

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, react-hook-form + zod, zustand, motion, Leaflet.

## Simulated in the demo

- WhatsApp messages (logged in admin, with previews; chat links are real `wa.me` links)
- Google Places search and Google Maps routing (free tiles + OSRM routing instead)
- Social posting to Facebook, Instagram, LinkedIn, YouTube
- Live tracking (simulated drive along the real route)
- Stock videos and images until the client supplies their own

## Build

```bash
npm run build
```
