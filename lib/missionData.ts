export interface PlanetMission {
  id: string;
  index: number;
  missionCode: string;
  planetName: string;
  shortLabel: string;
  classification: string;
  sectorTag: string;
  title: string;
  altitude: string;
  coords: string;
  accentHex: string;
  atmosphereHex: string;
  secondaryHex: string;
  texturePath: string;
  /** 3D world position of the planet center */
  position: [number, number, number];
  /** Planet sphere radius in Three.js world units */
  radius: number;
  /** Camera offset relative to planet position when settled in orbit */
  cameraOffset: [number, number, number];
  /** LookAt offset relative to planet position (shifts planet left/right/down in frame for asymmetric movie composition) */
  lookAtOffset: [number, number, number];
  /** Which side the HUD dossier anchors on desktop so it never obscures the planet */
  hudAlignment: "left" | "right" | "center";
  /** Special 3D orbital feature style */
  orbitalStyle: "combustion" | "fortress" | "oceanic" | "ringed" | "dawn";
  rotationSpeed: number;
  axialTilt: number;
}

export const PLANET_MISSIONS: PlanetMission[] = [
  {
    id: "hero",
    index: 0,
    missionCode: "01 // OVERVIEW",
    planetName: "GLAMOTH PRIME",
    shortLabel: "Overview",
    classification: "FULL-STACK & NETWORKS",
    sectorTag: "01 // OVERVIEW",
    title: "Overview",
    altitude: "ORBITAL // 32,000M",
    coords: "00.0X / 00.0Y / 00.0Z",
    accentHex: "#2dd4bf",
    atmosphereHex: "#34d399",
    secondaryHex: "#fbbf24",
    texturePath: "/textures/planet-glamoth.jpg",
    position: [0, 0, 0],
    radius: 4.3,
    cameraOffset: [-6.4, 1.35, 13.0],
    lookAtOffset: [-2.85, -0.08, 0],
    hudAlignment: "left",
    orbitalStyle: "combustion",
    rotationSpeed: 0.055,
    axialTilt: 0.18,
  },
  {
    id: "systems-security",
    index: 1,
    missionCode: "02 // SYSTEMS",
    planetName: "AEGIS-02",
    shortLabel: "Systems",
    classification: "ARCHITECTURE & DEFENSE",
    sectorTag: "02 // SYSTEMS & SECURITY",
    title: "Systems & Security",
    altitude: "STRATUM // 24,000M",
    coords: "+26.0X / -12.0Y / -38.0Z",
    accentHex: "#4ade80",
    atmosphereHex: "#22c55e",
    secondaryHex: "#2dd4bf",
    texturePath: "/textures/planet-aegis.jpg",
    position: [26, -12, -38],
    radius: 3.9,
    cameraOffset: [5.6, 1.5, 10.6],
    lookAtOffset: [2.5, 0.0, 0],
    hudAlignment: "right",
    orbitalStyle: "fortress",
    rotationSpeed: 0.045,
    axialTilt: -0.22,
  },
  {
    id: "systems",
    index: 2,
    missionCode: "03 // PROJECTS",
    planetName: "PELAGIA-03",
    shortLabel: "Projects",
    classification: "FEATURED BUILDS",
    sectorTag: "03 // FEATURED PROJECTS",
    title: "Featured Projects",
    altitude: "MESOSPHERE // 16,000M",
    coords: "-22.0X / +14.0Y / -78.0Z",
    accentHex: "#38bdf8",
    atmosphereHex: "#0ea5e9",
    secondaryHex: "#2dd4bf",
    texturePath: "/textures/planet-pelagia.jpg",
    position: [-22, 14, -78],
    radius: 4.5,
    cameraOffset: [-6.0, 2.2, 12.2],
    lookAtOffset: [-2.8, 0.0, 0],
    hudAlignment: "left",
    orbitalStyle: "oceanic",
    rotationSpeed: 0.04,
    axialTilt: 0.28,
  },
  {
    id: "arsenal",
    index: 3,
    missionCode: "04 // TECH STACK",
    planetName: "VESPER-04",
    shortLabel: "Tech Stack",
    classification: "CORE TECHNOLOGIES",
    sectorTag: "04 // TECH STACK",
    title: "Tech Stack",
    altitude: "TROPOSPHERE // 08,000M",
    coords: "+20.0X / +08.0Y / -118.0Z",
    accentHex: "#c084fc",
    atmosphereHex: "#a855f7",
    secondaryHex: "#38bdf8",
    texturePath: "/textures/planet-vesper.jpg",
    position: [20, 8, -118],
    radius: 4.1,
    cameraOffset: [6.2, -1.8, 12.6],
    lookAtOffset: [2.7, 0.2, 0],
    hudAlignment: "right",
    orbitalStyle: "ringed",
    rotationSpeed: 0.065,
    axialTilt: 0.36,
  },
  {
    id: "contact",
    index: 4,
    missionCode: "05 // CONTACT",
    planetName: "ELYSIUM-05",
    shortLabel: "Contact",
    classification: "OPEN TO SWE ROLES",
    sectorTag: "05 // CONTACT",
    title: "Contact",
    altitude: "SURFACE // 000M",
    coords: "00.0X / -06.0Y / -158.0Z",
    accentHex: "#2dd4bf",
    atmosphereHex: "#14b8a6",
    secondaryHex: "#fbbf24",
    texturePath: "/textures/planet-elysium.jpg",
    position: [0, -6, -158],
    radius: 5.4,
    cameraOffset: [0, 3.8, 11.4],
    lookAtOffset: [0, 2.1, 0],
    hudAlignment: "center",
    orbitalStyle: "dawn",
    rotationSpeed: 0.03,
    axialTilt: 0.12,
  },
];
