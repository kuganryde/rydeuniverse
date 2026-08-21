import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useStore } from "../state/store";
import { goToPlanet } from "../anim/animations";
import { toggleAudio } from "../anim/audio";
import { TECHS } from "../data/techs";

const SPEEDS = [0.5, 1, 2];

function LogoMark() {
  return (
    <svg width="30" height="34" viewBox="0 0 30 34" fill="none" aria-hidden>
      <path d="M15 1L28 8.5v15L15 31 2 23.5v-15L15 1z" stroke="#46e5ff" strokeWidth="1.2" />
      <path d="M15 7l7 4v8l-7 4-7-4v-8l7-4z" stroke="#3d7bff" strokeWidth="1" opacity="0.8" />
      <circle cx="15" cy="15" r="2.4" fill="#46e5ff" />
    </svg>
  );
}

function ctl(on: boolean) {
  return `p-2 transition-colors duration-200 ${on ? "text-cy" : "text-faint hover:text-dim"}`;
}

export default function HUD() {
  const entered = useStore((s) => s.entered);
  const manual = useStore((s) => s.manual);
  const hovered = useStore((s) => s.hovered);
  const playing = useStore((s) => s.playing);
  const speed = useStore((s) => s.speed);
  const audioOn = useStore((s) => s.audioOn);
  const audioBlocked = useStore((s) => s.audioBlocked);
  const rootRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const { setManual, setPlaying, setSpeed } = useStore.getState();

  useEffect(() => {
    if (!entered || !rootRef.current) return;
    const q = gsap.context(() => {
      gsap.fromTo(
        "[data-hud-item]",
        { autoAlpha: 0, y: -14 },
        { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.09, ease: "power3.out" }
      );
      gsap.fromTo(
        "[data-hud-bottom]",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.9, delay: 0.35, ease: "power2.out" }
      );
    }, rootRef.current);
    return () => q.revert();
  }, [entered]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const t = tipRef.current;
      if (t) t.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 16}px)`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setManual(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setManual]);

  if (!entered) return null;

  const hovTech = hovered ? TECHS[hovered - 1] : null;

  return (
    <div
      ref={rootRef}
      data-hud-root
      className="fixed inset-0 z-40 pointer-events-none font-hud select-none"
    >
      {/* top-left brand */}
      <div data-hud-item className="absolute top-5 left-5 md:top-7 md:left-8 flex items-center gap-3">
        <LogoMark />
        <div>
          <div className="font-display text-[13px] md:text-sm font-bold tracking-[0.26em] text-ink">
            RYDETECH <span className="text-cy">GLOBAL</span>
          </div>
          <div className="text-[9px] tracking-[0.32em] text-faint mt-1">
            TECHNOLOGY UNIVERSE // V2.6
          </div>
        </div>
      </div>

      {/* top-right status */}
      <div data-hud-item className="absolute top-5 right-5 md:top-7 md:right-8 text-right">
        <div className="flex items-center gap-2 justify-end">
          <span className="w-2 h-2 rounded-full bg-[#40ffaa] dot-online" />
          <span className="text-[10px] tracking-[0.28em] text-dim">
            SYSTEM STATUS: <span className="text-[#40ffaa]">ONLINE</span>
          </span>
        </div>
        <div className="text-[9px] tracking-[0.3em] text-faint mt-1.5 hidden md:block">
          UPLINK 42.7TB/S · LAT 4MS · NODE 8/8
        </div>
      </div>

      {/* bottom-center progress */}
      <div className="absolute bottom-5 inset-x-0 flex justify-center">
        <div data-hud-bottom className="flex flex-col items-center gap-2">
          <div data-hud-hint className="flex flex-col items-center gap-1.5">
            <span className="text-[9px] tracking-[0.42em] text-dim">SCROLL TO EXPLORE</span>
            <svg className="chev-anim" width="12" height="8" viewBox="0 0 12 8" fill="none">
              <path d="M1 1l5 5 5-5" stroke="#46e5ff" strokeWidth="1.4" />
            </svg>
          </div>
          <div className="text-[10px] tracking-[0.35em] text-cy" data-hud-counter>
            CORE
          </div>
          <div className="w-44 h-px bg-line relative overflow-hidden">
            <div
              data-hud-fill
              className="absolute inset-0 bg-cy origin-left"
              style={{ transform: "scaleX(0)", boxShadow: "0 0 8px rgba(70,229,255,0.9)" }}
            />
          </div>
        </div>
      </div>

      {/* bottom-left ambient audio toggle */}
      {!audioBlocked && (
        <div data-hud-item className="absolute bottom-5 left-5 md:bottom-7 md:left-8 pointer-events-auto">
          <button
            onClick={toggleAudio}
            aria-label={audioOn ? "Mute ambient audio" : "Play ambient audio"}
            className={`holo-panel clip-corner-sm px-3 py-2 flex items-center gap-2.5 transition-colors duration-200 ${
              audioOn ? "text-cy" : "text-faint hover:text-dim"
            }`}
          >
            <span className="flex items-end gap-[3px] h-[16px]" aria-hidden>
              {audioOn ? (
                <span className="eq">
                  <i style={{ height: 16 }} />
                  <i style={{ height: 16, animationDelay: "0.18s" }} />
                  <i style={{ height: 16, animationDelay: "0.36s" }} />
                </span>
              ) : (
                <>
                  <span className="inline-block w-[3px] h-[5px] bg-current opacity-60" />
                  <span className="inline-block w-[3px] h-[9px] bg-current opacity-60" />
                  <span className="inline-block w-[3px] h-[13px] bg-current opacity-60" />
                </>
              )}
            </span>
            <span className="text-[9px] tracking-[0.32em]">
              AMBIENT AUDIO // {audioOn ? "ON" : "OFF"}
            </span>
          </button>
        </div>
      )}

      {/* bottom-right simulation controls */}
      <div data-hud-item className="absolute bottom-5 right-5 md:bottom-7 md:right-8 pointer-events-auto">
        <div className="holo-panel clip-corner-sm p-2.5 flex items-center gap-1">
          <button aria-label="Play simulation" onClick={() => setPlaying(true)} className={ctl(playing)}>
            <svg width="9" height="10" viewBox="0 0 9 10">
              <path d="M0 0l9 5-9 5z" fill="currentColor" />
            </svg>
          </button>
          <button aria-label="Pause simulation" onClick={() => setPlaying(false)} className={ctl(!playing)}>
            <svg width="8" height="10" viewBox="0 0 8 10">
              <rect width="2.6" height="10" fill="currentColor" />
              <rect x="5.4" width="2.6" height="10" fill="currentColor" />
            </svg>
          </button>
          <span className="w-px h-5 bg-line mx-1" />
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`text-[9px] tracking-widest px-1.5 py-1 transition-colors duration-200 ${
                speed === s ? "text-cy" : "text-faint hover:text-dim"
              }`}
            >
              {s === 0.5 ? "0.5×" : `${s}×`}
            </button>
          ))}
        </div>
        <div className="text-right text-[8px] tracking-[0.3em] text-faint mt-1.5">
          ORBITAL SIMULATION
        </div>
      </div>

      {/* close manual focus */}
      {manual != null && (
        <div className="absolute top-20 md:top-24 right-5 md:right-8 pointer-events-auto">
          <button
            onClick={() => setManual(null)}
            className="btn-holo clip-corner-sm"
            style={{ padding: "0.6rem 1rem", fontSize: 10 }}
          >
            <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
              <path d="M9 1L1 9M1 1l8 8" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            CLOSE — RETURN TO UNIVERSE
          </button>
        </div>
      )}

      {/* mobile technology navigation */}
      <div
        className="md:hidden absolute bottom-[104px] inset-x-0 pointer-events-auto overflow-x-auto"
        style={{ scrollbarWidth: "none" }}
      >
        <div className="flex gap-2 px-4 w-max mx-auto">
          {TECHS.map((t, i) => (
            <button key={t.id} onClick={() => goToPlanet(i + 1)} className="chip-tech clip-corner-sm">
              {t.num} {t.id.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* hover tooltip */}
      <div
        ref={tipRef}
        className="fixed left-0 top-0 z-50 hidden md:block"
        style={{
          opacity: hovTech && manual == null ? 1 : 0,
          transition: "opacity 0.2s",
          pointerEvents: "none",
        }}
      >
        <div className="holo-panel clip-corner-sm px-3 py-2">
          <div className="text-[9px] tracking-[0.3em] text-faint">WORLD {hovTech?.num}</div>
          <div className="text-[11px] tracking-[0.2em]" style={{ color: hovTech?.glow }}>
            {hovTech?.name}
          </div>
          <div className="text-[8px] tracking-[0.25em] text-faint mt-1">CLICK TO ENTER ORBIT</div>
        </div>
      </div>
    </div>
  );
}
