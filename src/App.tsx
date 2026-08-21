import { lazy, Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import { initExperience, playIntro } from "./anim/animations";
import { initAudioAutoplay } from "./anim/audio";
import { useStore } from "./state/store";
import HUD from "./components/HUD";
import { IntroOverlay, JourneyOverlays, ManualPanel } from "./components/Overlays";
import Corporate from "./components/Corporate";
import Finale from "./components/Finale";

const UniverseScene = lazy(() => import("./three/UniverseScene"));

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ready = useStore((s) => s.ready);
  const manual = useStore((s) => s.manual);
  const bootedRef = useRef(false);

  /* master GSAP / ScrollTrigger experience */
  useEffect(() => {
    if (!rootRef.current) return;
    const ctx = initExperience(rootRef.current);
    initAudioAutoplay();
    return () => ctx.revert();
  }, []);

  /* lift the loader once the WebGL universe is live */
  useEffect(() => {
    if (!ready || bootedRef.current) return;
    bootedRef.current = true;
    gsap.to("[data-loader]", {
      autoAlpha: 0,
      duration: 0.7,
      delay: 0.25,
      onComplete: () => playIntro(),
    });
  }, [ready]);

  /* fallback if the context never reports ready */
  useEffect(() => {
    const t = setTimeout(() => {
      if (!bootedRef.current) {
        bootedRef.current = true;
        gsap.to("[data-loader]", {
          autoAlpha: 0,
          duration: 0.5,
          onComplete: () => playIntro(),
        });
      }
    }, 7000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div ref={rootRef} className="relative bg-void text-ink font-body">
      {/* boot screen */}
      <div
        data-loader
        className="fixed inset-0 z-[70] bg-void flex items-center justify-center"
      >
        <div className="font-hud text-[10px] tracking-[0.45em] text-dim">
          INITIALIZING UNIVERSE<span className="blink text-cy">_</span>
        </div>
      </div>

      {/* the 3D universe — fixed behind everything */}
      <div className="fixed inset-0 z-0">
        <Suspense fallback={null}>
          <UniverseScene />
        </Suspense>
      </div>

      {/* ambient screen fx */}
      <div className="fx-noise" aria-hidden />
      <div className="fx-vignette" aria-hidden />
      <div className="fx-scanlines" aria-hidden />
      <div className="fx-sweep" aria-hidden />

      <IntroOverlay />
      <HUD />
      {manual != null && <ManualPanel key={manual} index={manual} />}

      <main className="relative z-10">
        {/* opening spacer — the intro overlay owns this viewport */}
        <section id="intro" className="h-screen" aria-hidden />

        {/* pinned cinematic journey through the eight worlds */}
        <section id="journey" className="relative h-[1150vh]">
          <div id="journey-stage" className="h-screen w-full overflow-hidden">
            <JourneyOverlays />
          </div>
        </section>

        <Corporate />
        <Finale />
      </main>
    </div>
  );
}
