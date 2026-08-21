export interface TechMetric {
  label: string;
  value: number;
}

export interface TechRing {
  r: number;
  color: string;
  speed: number;
  seg?: boolean;
}

export interface Tech {
  id: string;
  num: string;
  name: string;
  sector: string;
  tagline: string;
  desc: string;
  colorA: string; // surface base
  colorB: string; // surface secondary
  glow: string; // emissive / accent
  atmo: string; // atmosphere tint
  variant: number; // shader variant id
  radius: number; // planet size
  orbit: number; // orbit distance from core
  speed: number; // orbital rad/s (base)
  phase: number; // starting angle
  camOffset: [number, number, number];
  rings: TechRing[];
  moons: number;
  metrics: TechMetric[];
  chips: string[];
}

export const TECHS: Tech[] = [
  {
    id: "ai",
    num: "01",
    name: "ARTIFICIAL INTELLIGENCE",
    sector: "NEURAL SYSTEMS",
    tagline: "Intelligence that transforms possibility into reality.",
    desc: "Self-evolving machine intelligence engineered into every layer of the RYDETECH universe — from perception to autonomous decision.",
    colorA: "#152a63",
    colorB: "#3d7bff",
    glow: "#7db8ff",
    atmo: "#4d8dff",
    variant: 0,
    radius: 1.25,
    orbit: 11,
    speed: 0.15,
    phase: 0.6,
    camOffset: [5.4, 1.7, 7.6],
    rings: [{ r: 2.15, color: "#4d8dff", speed: 0.25 }],
    moons: 2,
    metrics: [
      { label: "MACHINE LEARNING", value: 98 },
      { label: "GENERATIVE AI", value: 94 },
      { label: "AUTOMATION", value: 91 },
      { label: "COMPUTER VISION", value: 87 },
    ],
    chips: ["NEURAL CORES", "LLM OPS", "MLOPS"],
  },
  {
    id: "cloud",
    num: "02",
    name: "CLOUD",
    sector: "ORBITAL INFRASTRUCTURE",
    tagline: "Infrastructure that breathes at planetary scale.",
    desc: "Elastic cloud infrastructure and SaaS platforms that expand and contract like an atmosphere around your enterprise.",
    colorA: "#8fc7dd",
    colorB: "#eafcff",
    glow: "#aef1ff",
    atmo: "#7fe3ff",
    variant: 2,
    radius: 1.45,
    orbit: 13.5,
    speed: 0.13,
    phase: 2.9,
    camOffset: [-5.8, 2.5, 7.1],
    rings: [],
    moons: 3,
    metrics: [
      { label: "INFRASTRUCTURE", value: 96 },
      { label: "SAAS DELIVERY", value: 93 },
      { label: "EDGE COMPUTING", value: 88 },
      { label: "ELASTIC SCALE", value: 90 },
    ],
    chips: ["KUBERNETES", "EDGE NODES", "SAAS"],
  },
  {
    id: "cyber",
    num: "03",
    name: "CYBER",
    sector: "DEFENSE PERIMETER",
    tagline: "A shield that never sleeps, a perimeter that never breaks.",
    desc: "Autonomous cybersecurity and digital protection — encrypted, zero-trust, and scanning every signal that crosses the perimeter.",
    colorA: "#23272e",
    colorB: "#ff3b52",
    glow: "#ff5a45",
    atmo: "#ff3b52",
    variant: 3,
    radius: 1.2,
    orbit: 16,
    speed: 0.115,
    phase: 5.1,
    camOffset: [5.9, 0.9, 6.7],
    rings: [
      { r: 2.0, color: "#ff3b52", speed: 0.7 },
      { r: 2.55, color: "#ff5a45", speed: -0.45, seg: true },
    ],
    moons: 1,
    metrics: [
      { label: "THREAT DETECTION", value: 97 },
      { label: "ZERO TRUST", value: 92 },
      { label: "ENCRYPTION", value: 95 },
      { label: "INCIDENT RESPONSE", value: 89 },
    ],
    chips: ["ZERO TRUST", "SOC-24/7", "QUANTUM-SAFE"],
  },
  {
    id: "data",
    num: "04",
    name: "DATA",
    sector: "SIGNAL REFINERY",
    tagline: "Every signal refined into decision.",
    desc: "Data intelligence and analytics pipelines that turn raw cosmic noise into clear, real-time strategic signal.",
    colorA: "#04202a",
    colorB: "#19e3b1",
    glow: "#2dffc4",
    atmo: "#17e8b6",
    variant: 1,
    radius: 1.3,
    orbit: 18.5,
    speed: 0.1,
    phase: 1.7,
    camOffset: [-5.5, 3.1, 7.5],
    rings: [{ r: 2.3, color: "#19e3b1", speed: -0.3, seg: true }],
    moons: 2,
    metrics: [
      { label: "REALTIME ANALYTICS", value: 95 },
      { label: "DATA PIPELINES", value: 92 },
      { label: "GOVERNANCE", value: 88 },
      { label: "PREDICTIVE MODELS", value: 91 },
    ],
    chips: ["STREAMS", "LAKEHOUSE", "BI"],
  },
  {
    id: "software",
    num: "05",
    name: "SOFTWARE",
    sector: "CONSTRUCTION YARD",
    tagline: "Digital products engineered like spacecraft.",
    desc: "Enterprise software and digital products built with aerospace-grade discipline — precise, reliable, made to travel far.",
    colorA: "#101b33",
    colorB: "#ffb347",
    glow: "#ffc86b",
    atmo: "#6aa5ff",
    variant: 1,
    radius: 1.15,
    orbit: 21,
    speed: 0.088,
    phase: 4.0,
    camOffset: [5.1, 2.3, 6.9],
    rings: [],
    moons: 2,
    metrics: [
      { label: "PRODUCT ENGINEERING", value: 96 },
      { label: "ENTERPRISE PLATFORMS", value: 93 },
      { label: "API ECOSYSTEMS", value: 90 },
      { label: "UX SYSTEMS", value: 88 },
    ],
    chips: ["PLATFORMS", "APIS", "DEVEX"],
  },
  {
    id: "robotics",
    num: "06",
    name: "ROBOTICS",
    sector: "AUTOMATION FOUNDRY",
    tagline: "Machines that move the universe forward.",
    desc: "Automation, IoT and smart systems — a mechanical orchestra of sensors, actuators and autonomous operations.",
    colorA: "#2b323d",
    colorB: "#ff8a3d",
    glow: "#ffd166",
    atmo: "#9fb4c9",
    variant: 4,
    radius: 1.35,
    orbit: 23.5,
    speed: 0.077,
    phase: 0.2,
    camOffset: [-5.9, 1.3, 7.3],
    rings: [{ r: 2.25, color: "#ffd166", speed: 0.35 }],
    moons: 3,
    metrics: [
      { label: "PROCESS AUTOMATION", value: 94 },
      { label: "IOT NETWORKS", value: 91 },
      { label: "SMART SYSTEMS", value: 89 },
      { label: "AUTONOMOUS OPS", value: 86 },
    ],
    chips: ["IOT MESH", "RPA", "SENSORS"],
  },
  {
    id: "blockchain",
    num: "07",
    name: "BLOCKCHAIN",
    sector: "TRUST LATTICE",
    tagline: "Trust crystallized into mathematics.",
    desc: "Web3 and decentralized technology — an interlocking lattice of blocks where every transaction becomes permanent light.",
    colorA: "#0d2b33",
    colorB: "#25f4ee",
    glow: "#7afcff",
    atmo: "#29f0e4",
    variant: 5,
    radius: 1.25,
    orbit: 26,
    speed: 0.068,
    phase: 2.2,
    camOffset: [5.7, 2.9, 6.7],
    rings: [],
    moons: 4,
    metrics: [
      { label: "SMART CONTRACTS", value: 92 },
      { label: "DECENTRALIZED APPS", value: 88 },
      { label: "TOKEN SYSTEMS", value: 85 },
      { label: "DIGITAL IDENTITY", value: 90 },
    ],
    chips: ["WEB3", "CONSENSUS", "DIDS"],
  },
  {
    id: "future",
    num: "08",
    name: "FUTURE",
    sector: "QUANTUM FRONTIER",
    tagline: "Technologies that do not exist yet — until now.",
    desc: "AR/VR, quantum computing and emerging technology — the unstable, shimmering frontier where the next universe condenses.",
    colorA: "#171238",
    colorB: "#b06bff",
    glow: "#e08bff",
    atmo: "#a06bff",
    variant: 6,
    radius: 1.3,
    orbit: 28.5,
    speed: 0.06,
    phase: 5.6,
    camOffset: [0.4, 2.1, 8.6],
    rings: [{ r: 2.4, color: "#b06bff", speed: -0.5, seg: true }],
    moons: 2,
    metrics: [
      { label: "SPATIAL COMPUTING", value: 90 },
      { label: "QUANTUM RESEARCH", value: 84 },
      { label: "NEURAL INTERFACES", value: 81 },
      { label: "EMERGING TECH", value: 93 },
    ],
    chips: ["XR", "QUANTUM", "BCI"],
  },
];

export const DASH_TILES = [
  { label: "AI INNOVATION", value: 94, hue: "#7db8ff", spark: "M0,34 C14,30 22,18 34,20 C48,22 54,8 70,10 C84,12 92,4 110,6" },
  { label: "DIGITAL AUTOMATION", value: 87, hue: "#ffd166", spark: "M0,30 C12,26 26,28 38,18 C50,10 62,16 76,10 C90,5 100,9 110,3" },
  { label: "CYBER RESILIENCE", value: 92, hue: "#ff5a45", spark: "M0,26 C10,32 22,12 34,18 C46,24 58,6 72,12 C86,18 98,4 110,8" },
  { label: "CLOUD ELASTICITY", value: 89, hue: "#7fe3ff", spark: "M0,32 C16,24 28,28 42,16 C56,6 68,14 82,8 C94,4 104,6 110,2" },
  { label: "DATA VELOCITY", value: 96, hue: "#2dffc4", spark: "M0,36 C12,30 24,32 36,22 C50,12 64,18 78,8 C90,2 102,6 110,1" },
  { label: "TRANSFORMATION INDEX", value: 91, hue: "#e08bff", spark: "M0,28 C14,24 26,18 40,20 C54,22 66,8 80,12 C94,15 102,5 110,7" },
];
