import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";
import { enterUniverse } from "../anim/animations";
import { TECHS } from "../data/techs";
import type { Tech } from "../data/techs";

/* ------------------------------------------------------------------ */
/*  Opening cinematic overlay                                          */
/* ------------------------------------------------------------------ */

export function IntroOverlay() {
  const title = "RYDETECH GLOBAL";
  return (
    <div
      data-intro-root
      className="fixed inset-0 z-50 bg-void flex flex-col items-center justify-center text-center px-6"
    >
      <div
        data-intro-cap
        className="font-hud text-[10px] md:text-[11px] tracking-[0.5em] text-faint"
        style={{ opacity: 0 }}
      >
        DEEP SPACE // SIGNAL ACQUIRED
      </div>

      <h1
        data-intro-title
        className="font-display font-black text-[11vw] md:text-7xl leading-none mt-8"
        aria-label={title}
      >
        {title.split("").map((ch, i) =>
          ch === " " ? (
            <span key={i} className="inline-block w-[0.4em]" style={{ opacity: 0 }} />
          ) : (
            <span
              key={i}
              className={`inline-block ${i > 8 ? "text-cy" : "text-ink"}`}
              style={{ opacity: 0, textShadow: i > 8 ? "0 0 34px rgba(70,229,255,0.55)" : undefined }}
            >
              {ch}
            </span>
          )
        )}
      </h1>

      <div
        data-intro-sub
        className="font-hud text-[10px] md:text-xs text-dim mt-7 tracking-[0.34em]"
        style={{ opacity: 0 }}
      >
        THE DIGITAL UNIVERSE OF TOMORROW
      </div>

      <button
        data-intro-cta
        onClick={() => enterUniverse()}
        className="btn-holo clip-corner mt-14 group"
        style={{ opacity: 0, padding: "1.05rem 2.1rem", fontSize: 12 }}
      >
        ENTER THE UNIVERSE
        <svg
          className="transition-transform duration-300 group-hover:translate-x-1.5"
          width="16"
          height="10"
          viewBox="0 0 16 10"
          fill="none"
        >
          <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>

      <div
        data-intro-hint
        className="absolute bottom-10 font-hud text-[9px] tracking-[0.4em] text-faint"
        style={{ opacity: 0 }}
      >
        8 TECHNOLOGY WORLDS · 1 CORE · ∞ POSSIBILITIES
      </div>

      <div className="absolute top-6 left-6 font-hud text-[9px] tracking-[0.3em] text-faint/60">
        RG-UNIVERSE / 001
      </div>
      <div className="absolute top-6 right-6 font-hud text-[9px] tracking-[0.3em] text-faint/60">
        SIGNAL 98.2%
      </div>
      <div className="absolute bottom-6 left-6 font-hud text-[9px] tracking-[0.3em] text-faint/60 hidden md:block">
        51.5074° N / 0.1278° W — EARTH
      </div>
      <div className="absolute bottom-6 right-6 font-hud text-[9px] tracking-[0.3em] text-faint/60 hidden md:block">
        T-MINUS ∞
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Pinned journey overlays                                            */
/* ------------------------------------------------------------------ */

function CenterPanel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div
      data-panel={id}
      className="absolute inset-0 flex items-center justify-center text-center px-6 pointer-events-none"
    >
      <div>{children}</div>
    </div>
  );
}

function TechPanel({ tech, index, side }: { tech: Tech; index: number; side: "left" | "right" }) {
  return (
    <div
      data-panel={index}
      className={`absolute inset-0 flex pointer-events-none px-4 md:px-14 pb-40 md:pb-0 items-end md:items-center ${
        side === "left" ? "md:justify-start" : "md:justify-end"
      }`}
    >
      <article className="holo-panel clip-corner w-full md:w-[440px] p-6 md:p-7">
        <header className="flex items-baseline justify-between font-hud">
          <span className="text-[10px] tracking-[0.4em]" style={{ color: tech.glow }}>
            WORLD {tech.num}
          </span>
          <span className="text-[9px] tracking-[0.3em] text-faint">{tech.sector}</span>
        </header>

        <h3 className="font-display font-bold text-2xl md:text-[27px] leading-tight mt-3">
          {tech.name}
        </h3>
        <p className="text-sm md:text-[15px] mt-2 leading-snug" style={{ color: tech.glow }}>
          {tech.tagline}
        </p>
        <p className="text-xs text-dim leading-relaxed mt-3">{tech.desc}</p>

        <ul className="mt-5 space-y-3">
          {tech.metrics.map((m, mi) => (
            <li key={m.label} className={mi > 1 ? "hidden min-[430px]:block" : ""}>
              <div className="flex justify-between font-hud text-[9px] tracking-[0.25em]">
                <span className="text-dim">{m.label}</span>
                <span className="text-ink">{m.value}%</span>
              </div>
              <div className="h-[3px] bg-line mt-1.5 overflow-hidden">
                <span
                  data-mfill
                  data-w={m.value}
                  className="block h-full"
                  style={{ width: "0%", background: tech.glow, boxShadow: `0 0 10px ${tech.glow}` }}
                />
              </div>
            </li>
          ))}
        </ul>

        <footer className="flex gap-2 mt-5 flex-wrap">
          {tech.chips.map((c) => (
            <span key={c} className="chip-tech clip-corner-sm cursor-default">
              {c}
            </span>
          ))}
        </footer>
      </article>
    </div>
  );
}

export function JourneyOverlays() {
  return (
    <>
      <CenterPanel id="core">
        <div className="font-hud text-[10px] md:text-[11px] tracking-[0.45em] text-cy">
          RYDETECH GLOBAL CORE
        </div>
        <h2 className="font-display font-black text-5xl md:text-8xl mt-5 leading-[0.95]">
          THE CORE
        </h2>
        <p className="font-hud text-[10px] md:text-[11px] tracking-[0.3em] text-dim mt-6">
          SOURCE OF ALL SYSTEMS · 8 WORLDS IN ORBIT
        </p>
      </CenterPanel>

      <CenterPanel id="worlds">
        <h2 className="font-display font-black text-4xl md:text-7xl leading-[1.04]">
          <span className="block">EIGHT WORLDS.</span>
          <span className="block text-outline mt-3">ONE DIGITAL UNIVERSE.</span>
        </h2>
      </CenterPanel>

      {TECHS.map((t, i) => (
        <TechPanel key={t.id} tech={t} index={i + 1} side={i % 2 === 0 ? "right" : "left"} />
      ))}

      <CenterPanel id="end">
        <h2 className="font-display font-black text-4xl md:text-7xl leading-[1.04]">
          THE FUTURE
          <br />
          <span className="text-cy">IS CONNECTED.</span>
        </h2>
        <p className="font-hud text-[10px] tracking-[0.4em] text-dim mt-7">
          CONTINUE TO THE ECOSYSTEM ↓
        </p>
      </CenterPanel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Manual focus — info panel shown after clicking a planet            */
/* ------------------------------------------------------------------ */

export function ManualPanel({ index }: { index: number }) {
  const tech = TECHS[index - 1];
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const q = gsap.context(() => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", delay: 0.3 }
      );
      gsap.fromTo(
        "[data-mp-fill]",
        { width: "0%" },
        {
          width: (_i: number, t: Element) => ((t as HTMLElement).dataset.w || "90") + "%",
          duration: 0.9,
          stagger: 0.07,
          ease: "power2.out",
          delay: 0.5,
        }
      );
    }, el);
    return () => q.revert();
  }, [index]);

  if (!tech) return null;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none flex items-end justify-center pb-44 px-4 md:items-center md:justify-end md:pb-0 md:pr-10">
      <div ref={inner} style={{ opacity: 0 }}>
        <article className="holo-panel clip-corner w-[min(92vw,390px)] p-6">
          <header className="flex items-baseline justify-between font-hud">
            <span className="text-[10px] tracking-[0.4em]" style={{ color: tech.glow }}>
              ORBIT LOCKED — WORLD {tech.num}
            </span>
            <span className="text-[9px] tracking-[0.3em] text-faint">{tech.sector}</span>
          </header>
          <h3 className="font-display font-bold text-xl md:text-2xl leading-tight mt-3">
            {tech.name}
          </h3>
          <p className="text-sm mt-2 leading-snug" style={{ color: tech.glow }}>
            {tech.tagline}
          </p>
          <ul className="mt-5 space-y-3">
            {tech.metrics.map((m) => (
              <li key={m.label}>
                <div className="flex justify-between font-hud text-[9px] tracking-[0.25em]">
                  <span className="text-dim">{m.label}</span>
                  <span className="text-ink">{m.value}%</span>
                </div>
                <div className="h-[3px] bg-line mt-1.5 overflow-hidden">
                  <span
                    data-mp-fill
                    data-w={m.value}
                    className="block h-full"
                    style={{ width: "0%", background: tech.glow, boxShadow: `0 0 10px ${tech.glow}` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="font-hud text-[8px] tracking-[0.3em] text-faint mt-5">
            ESC OR CLOSE TO RETURN TO THE UNIVERSE
          </p>
        </article>
      </div>
    </div>
  );
}
