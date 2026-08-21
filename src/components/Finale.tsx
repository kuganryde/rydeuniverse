import { scrollToId } from "../anim/animations";

export default function Finale() {
  return (
    <>
      <section id="finale" className="relative h-[190vh]">
        <div className="sticky top-0 h-screen flex flex-col items-center justify-center text-center px-6">
          <div data-fline className="font-hud text-[10px] tracking-[0.5em] text-cy" style={{ opacity: 0 }}>
            // FINAL TRANSMISSION
          </div>
          <h2 className="font-display font-black text-5xl md:text-8xl leading-[0.98] mt-6">
            <span data-fline className="block" style={{ opacity: 0 }}>
              READY TO ENTER
            </span>
            <span data-fline className="block text-outline mt-3" style={{ opacity: 0 }}>
              THE FUTURE?
            </span>
          </h2>
          <p data-fline className="text-dim text-sm md:text-base max-w-md leading-relaxed mt-8" style={{ opacity: 0 }}>
            All eight worlds are in orbit. The Core is pulsing. The only missing signal is yours.
          </p>
          <div data-fline className="flex flex-col sm:flex-row gap-4 mt-12" style={{ opacity: 0 }}>
            <button
              onClick={() => scrollToId("#journey")}
              className="btn-holo btn-primary clip-corner group"
              style={{ padding: "1rem 2rem", fontSize: 11 }}
            >
              EXPLORE RYDETECH GLOBAL
              <svg
                className="transition-transform duration-300 group-hover:-translate-y-1"
                width="10"
                height="12"
                viewBox="0 0 10 12"
                fill="none"
              >
                <path d="M5 12V1M1 5l4-4 4 4" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <a
              href="mailto:hello@rydetech.global"
              className="btn-holo clip-corner"
              style={{ padding: "1rem 2rem", fontSize: 11 }}
            >
              START A CONVERSATION
            </a>
          </div>
          <div data-fline className="absolute bottom-10 font-hud text-[9px] tracking-[0.4em] text-faint" style={{ opacity: 0 }}>
            THE CORE PULSES · THE UNIVERSE EXPANDS
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-line" style={{ background: "#020409" }}>
        <div className="max-w-6xl mx-auto px-6 py-14 grid md:grid-cols-3 gap-10">
          <div>
            <div className="font-display font-bold text-sm tracking-[0.26em]">
              RYDETECH <span className="text-cy">GLOBAL</span>
            </div>
            <p className="font-hud text-[9px] tracking-[0.3em] text-faint mt-3 leading-relaxed">
              THE DIGITAL UNIVERSE OF TOMORROW
              <br />
              EIGHT WORLDS · ONE CORE
            </p>
          </div>
          <nav className="font-hud text-[10px] tracking-[0.3em] text-dim space-y-3">
            {(
              [
                ["THE UNIVERSE", "#journey"],
                ["ECOSYSTEM", "#eco"],
                ["TELEMETRY", "#dash"],
                ["TRANSMISSION", "mailto:hello@rydetech.global"],
              ] as const
            ).map(([label, target]) =>
              target.startsWith("mailto:") ? (
                <a key={label} href={target} className="block hover:text-cy transition-colors duration-200">
                  {label} ↗
                </a>
              ) : (
                <button key={label} onClick={() => scrollToId(target)} className="block hover:text-cy transition-colors duration-200">
                  {label} →
                </button>
              )
            )}
          </nav>
          <div className="font-hud text-[9px] tracking-[0.25em] text-faint md:text-right space-y-2">
            <p>© 2026 RYDETECH GLOBAL</p>
            <p>ORBITAL DESIGN SYSTEM v2.6</p>
            <p className="text-cy/70">TRANSMISSION ENDS ▮</p>
          </div>
        </div>
      </footer>
    </>
  );
}
