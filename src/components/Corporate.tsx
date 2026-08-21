import { DASH_TILES, TECHS } from "../data/techs";
import { goToPlanet } from "../anim/animations";

/* ------------------------------------------------------------------ */
/*  Ecosystem network (universe → network metaphor)                    */
/* ------------------------------------------------------------------ */

const CX = 430;
const CY = 280;
const NODES = TECHS.map((t, i) => {
  const ang = ((-90 + i * 45) * Math.PI) / 180;
  return { t, x: CX + Math.cos(ang) * 300, y: CY + Math.sin(ang) * 175 };
});

function Ecosystem() {
  return (
    <section id="eco" className="relative py-28 md:py-40 overflow-hidden" style={{ background: "linear-gradient(180deg, rgba(2,4,9,0.55) 0%, rgba(3,8,17,0.94) 18%, rgba(3,8,17,0.96) 100%)" }}>
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-6">
        <div data-reveal className="font-hud text-[10px] tracking-[0.45em] text-cy">
          // 01 — UNIVERSE → NETWORK → BUSINESS → IMPACT
        </div>
        <h2 data-reveal className="font-display font-black text-4xl md:text-6xl leading-[1.02] mt-5 max-w-3xl">
          OUR TECHNOLOGY <span className="text-cy">ECOSYSTEM</span>
        </h2>
        <p data-reveal className="text-dim text-sm md:text-base max-w-xl mt-5 leading-relaxed">
          The RYDETECH GLOBAL Core collapses into a single luminous network. Eight technology
          worlds become eight interconnected practices — each one feeding energy into the others.
          Select a node to travel back to its world.
        </p>

        <div data-eco className="mt-14 w-full" style={{ maxWidth: 860, margin: "3.5rem auto 0" }}>
          <svg viewBox="0 0 860 560" className="w-full h-auto" role="img" aria-label="RYDETECH technology ecosystem network">
            {/* outer lattice */}
            <ellipse
              data-eco-ring
              cx={CX}
              cy={CY}
              rx={300}
              ry={175}
              fill="none"
              stroke="#14273f"
              strokeWidth="1"
              strokeDasharray="1"
              strokeDashoffset="1"
              pathLength={1}
            />
            {/* core links */}
            {NODES.map(({ t, x, y }) => (
              <line
                key={`l-${t.id}`}
                data-eline
                x1={CX}
                y1={CY}
                x2={x}
                y2={y}
                stroke={t.glow}
                strokeOpacity="0.5"
                strokeWidth="1.1"
                strokeDasharray="1"
                strokeDashoffset="1"
                pathLength={1}
              />
            ))}
            {/* core */}
            <g data-eco-core style={{ opacity: 0 }}>
              <circle cx={CX} cy={CY} r={34} fill="#06101f" stroke="#46e5ff" strokeWidth="1.4" />
              <circle cx={CX} cy={CY} r={13} fill="#46e5ff" opacity="0.85" />
              <circle cx={CX} cy={CY} r={22} fill="none" stroke="#46e5ff" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 5" />
              <text x={CX} y={CY + 56} textAnchor="middle" fill="#46e5ff" fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="4">
                CORE
              </text>
            </g>
            {/* nodes */}
            {NODES.map(({ t, x, y }, i) => (
              <g
                key={t.id}
                data-enode
                style={{ opacity: 0, cursor: "pointer" }}
                onClick={() => goToPlanet(i + 1)}
              >
                <circle cx={x} cy={y} r={17} fill="rgba(4,10,22,0.92)" stroke={t.glow} strokeWidth="1.2" />
                <circle cx={x} cy={y} r={5} fill={t.glow} />
                <text x={x} y={y - 30} textAnchor="middle" fill={t.glow} fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="2">
                  {t.num}
                </text>
                <text x={x} y={y + 36} textAnchor="middle" fill="#7e94b4" fontSize="9.5" fontFamily="JetBrains Mono, monospace" letterSpacing="2.5">
                  {t.id.toUpperCase()}
                </text>
                <title>{`${t.name} — return to this world`}</title>
              </g>
            ))}
          </svg>
        </div>

        <div data-reveal className="grid md:grid-cols-3 gap-6 mt-16">
          {[
            { k: "UNIVERSE", d: "Eight specialized technology worlds, each with its own physics, teams and craft." },
            { k: "NETWORK", d: "Shared data, shared platforms and shared intelligence flowing between every world." },
            { k: "IMPACT", d: "One continuously evolving ecosystem engineered around measurable outcomes for your business." },
          ].map((b, i) => (
            <div key={b.k} className="holo-panel clip-corner p-6">
              <div className="font-hud text-[10px] tracking-[0.4em] text-cy">0{i + 1} — {b.k}</div>
              <p className="text-sm text-dim leading-relaxed mt-3">{b.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Innovation dashboard                                               */
/* ------------------------------------------------------------------ */

function Dashboard() {
  return (
    <section id="dash" className="relative py-28 md:py-36" style={{ background: "rgba(3,7,15,0.96)" }}>
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div data-reveal className="font-hud text-[10px] tracking-[0.45em] text-cy">
              // 02 — INNOVATION TELEMETRY
            </div>
            <h2 data-reveal className="font-display font-black text-4xl md:text-6xl leading-[1.02] mt-5">
              SIGNALS FROM <span className="text-outline">THE CORE</span>
            </h2>
          </div>
          <div data-reveal className="eq flex items-end" aria-hidden>
            {Array.from({ length: 26 }).map((_, i) => (
              <i key={i} style={{ animationDelay: `${(i % 9) * 0.11}s`, height: `${10 + ((i * 7) % 5) * 5}px` }} />
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-14">
          {DASH_TILES.map((tile) => (
            <div key={tile.label} data-tile className="holo-panel clip-corner p-6" style={{ opacity: 0 }}>
              <div className="flex items-center justify-between">
                <span className="font-hud text-[9px] tracking-[0.3em] text-dim">{tile.label}</span>
                <span className="w-2 h-2" style={{ background: tile.hue, boxShadow: `0 0 10px ${tile.hue}` }} />
              </div>
              <div
                data-count={String(tile.value)}
                className="font-display font-black text-5xl mt-4"
                style={{ color: tile.hue }}
              >
                +0%
              </div>
              <div className="h-1 bg-line mt-5 overflow-hidden">
                <div data-dbar data-w={tile.value} className="h-full" style={{ width: "0%", background: tile.hue, boxShadow: `0 0 12px ${tile.hue}` }} />
              </div>
              <svg viewBox="0 0 110 40" className="w-full h-12 mt-4" preserveAspectRatio="none" aria-hidden>
                <path
                  data-spark
                  d={tile.spark}
                  fill="none"
                  stroke={tile.hue}
                  strokeWidth="1.6"
                  strokeOpacity="0.85"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  pathLength={1}
                />
              </svg>
              <div className="font-hud text-[8px] tracking-[0.3em] text-faint mt-2">CONCEPT SIGNAL // CYCLE 2026</div>
            </div>
          ))}
        </div>

        <p data-reveal className="font-hud text-[9px] tracking-[0.25em] text-faint mt-8">
          * CONCEPTUAL BRAND VISUALIZATION — NOT A CLAIM OF ACTUAL PERFORMANCE.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Mission                                                            */
/* ------------------------------------------------------------------ */

function Mission() {
  return (
    <section id="mission" className="relative py-32 md:py-48 overflow-hidden" style={{ background: "linear-gradient(180deg, rgba(3,7,15,0.96), rgba(2,4,9,0.6) 70%, rgba(2,4,9,0.2))" }}>
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="relative max-w-5xl mx-auto px-6">
        <div className="font-hud text-[10px] tracking-[0.45em] text-cy">// 03 — MISSION</div>
        <h2 className="font-display font-black text-4xl md:text-7xl leading-[1.03] mt-6">
          <span data-mline className="block" style={{ opacity: 0 }}>
            BUILDING THE DIGITAL
          </span>
          <span data-mline className="block text-outline mt-2" style={{ opacity: 0 }}>
            UNIVERSE OF TOMORROW
          </span>
        </h2>
        <p
          data-mission
          className="text-lg md:text-2xl leading-relaxed text-ink/90 mt-12 max-w-3xl font-medium"
        >
          RYDETECH GLOBAL connects intelligent technologies, digital infrastructure, data,
          automation and emerging innovation into a continuously evolving technology ecosystem.
        </p>
        <div data-reveal className="flex flex-wrap gap-3 mt-12">
          {["INTELLIGENT TECHNOLOGY", "DIGITAL INFRASTRUCTURE", "EMERGING INNOVATION"].map((c) => (
            <span key={c} className="chip-tech clip-corner-sm cursor-default">{c}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Corporate() {
  return (
    <>
      <Ecosystem />
      <Dashboard />
      <Mission />
    </>
  );
}
