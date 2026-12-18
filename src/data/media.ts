/**
 * Demo media (Unsplash / Mixkit free licences). Every one of these is
 * replaceable from the admin dashboard (Website Content → section → image /
 * video). OptoTech will supply its own factory videos and photography.
 */
const u = (id: string, w = 1600) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`

export const IMG = {
  fiberRack: u("photo-1594915440248-1e419eba6611"),
  fiberGlow: u("photo-1776052823208-b9d3df048e34"),
  fiberStrands: u("photo-1604869515882-4d10fa4b0492"),
  network: u("photo-1558494949-ef010cbdcc31"),
  patchPanel: u("photo-1683322499436-f4383dd59f5a"),
  dataCenter: u("photo-1564457461758-8ff96e439e83"),
  dataCenter2: u("photo-1584169417032-d34e8d805e8b"),
  tower: u("photo-1533664488202-6af66d26c44a"),
  towerSunset: u("photo-1787232929135-66199342155b"),
  factory: u("photo-1496247749665-49cf5b1022e9"),
  factoryEngineers: u("photo-1581091212991-8891c7d4bd9b"),
  factory2: u("photo-1647427060118-4911c9821b82"),
  reel: u("photo-1758965364875-e090e5423d2d"),
  spools: u("photo-1775714351784-51e93e4c12a7"),
  woodSpools: u("photo-1777269390102-2284b67b9183"),
  engineer: u("photo-1555963966-b7ae5404b6ed"),
  lineman: u("photo-1597502310092-31cdaa35b46d"),
  worker: u("photo-1595831708961-1b13c0dd2422"),
  lahore: u("photo-1531804308561-b6438d25a810"),
  cityNight: u("photo-1759210720487-c74d9764da79"),
  skyline: u("photo-1744182896518-fd1233b5c568"),
  linemenTruck: u("photo-1759542877886-39d81e8f2eee"),
  powerLines: u("photo-1473341304170-971dccb5ac1e"),
  team: u("photo-1522071820081-009f0129c71c"),
  meeting: u("photo-1552664730-d307ca884978"),
  // aliases used in seed data
  fiberBlue: u("photo-1594915440248-1e419eba6611"),
  city: u("photo-1759210720487-c74d9764da79"),
  spoolsAlt: u("photo-1758965364875-e090e5423d2d"),
  lab: u("photo-1581091212991-8891c7d4bd9b"),
  office: u("photo-1552664730-d307ca884978"),
}

const m = (id: number) => `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`

export const VIDEO = {
  fiber: m(14887),
  fiber2: m(14886),
  serverCables: m(47050),
  datacenter: m(7870),
  technician: m(23210),
  factory: m(14631),
  machinery: m(17675),
  factoryStaff: m(22032),
  city: m(49878),
  tower: m(9476),
  engineers: m(23375),
  towerEngineers: m(23407),
  network: m(26778),
  powerLines: m(28351),
}
