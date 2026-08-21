import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { bus, QUALITY } from "../state/bus";
import { useStore } from "../state/store";
import { TECHS } from "../data/techs";
import { startAudio } from "./audio";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/** timeline geometry (in scrub-seconds) */
const SEG = 0.95; // duration of one planet segment
const P_START = 2.2; // planet segments begin
const TOTAL = 12; // total journey length

let introTl: gsap.core.Timeline | null = null;
let entered = false;

/* ------------------------------------------------------------------ */
/*  Public controls                                                    */
/* ------------------------------------------------------------------ */

export function enterUniverse(immediate = false) {
  if (entered) return;
  entered = true;
  document.documentElement.classList.remove("scroll-lock");
  useStore.getState().set({ entered: true });
  startAudio();

  introTl?.kill();
  gsap.to("[data-intro-root]", {
    autoAlpha: 0,
    scale: 1.05,
    duration: immediate || QUALITY.reduced ? 0 : 0.8,
    ease: "power2.inOut",
  });
  gsap.to(bus.stars, {
    opacity: 1,
    duration: immediate || QUALITY.reduced ? 0 : 1.6,
    ease: "power1.out",
    overwrite: "auto",
  });
  gsap.to(bus.offset, {
    x: 0,
    y: 3,
    z: 30,
    duration: immediate || QUALITY.reduced ? 0 : 2.4,
    ease: "power2.inOut",
    overwrite: "auto",
  });
  if (!immediate && !QUALITY.reduced) {
    gsap.to(window, {
      scrollTo: { y: "#journey", autoKill: true },
      duration: 2.8,
      ease: "power2.inOut",
      delay: 0.45,
    });
  }
}

export function playIntro() {
  introTl?.play(0);
}

/** scroll the pinned journey to a given world (1..8) */
export function goToPlanet(i: number) {
  useStore.getState().setManual(null);
  const st = bus.journeyST;
  if (!st) return;
  const t = P_START + (i - 1) * SEG + SEG * 0.45;
  const y = st.start + (t / TOTAL) * (st.end - st.start);
  gsap.to(window, {
    scrollTo: { y, autoKill: true },
    duration: QUALITY.reduced ? 0 : 1.8,
    ease: "power2.inOut",
  });
}

export function scrollToId(id: string) {
  gsap.to(window, {
    scrollTo: { y: id, autoKill: true },
    duration: QUALITY.reduced ? 0 : 2.0,
    ease: "power2.inOut",
  });
}

/* ------------------------------------------------------------------ */
/*  Master experience — call once, revert the context on unmount       */
/* ------------------------------------------------------------------ */

export function initExperience(root: HTMLElement): gsap.Context {
  const ctx = gsap.context(() => {
    const reduced = QUALITY.reduced;

    gsap.set("[data-panel]", { autoAlpha: 0, y: 36 });
    gsap.set("[data-mfill]", { width: "0%" });

    /* ---------------- intro (pre-scroll cinematic) ---------------- */
    introTl = gsap.timeline({ defaults: { ease: "power2.out" }, paused: true });
    if (reduced) {
      bus.stars.opacity = 1;
      bus.offset.y = 5;
      bus.offset.z = 46;
      introTl
        .set("[data-intro-cap], [data-intro-sub], [data-intro-cta], [data-intro-hint]", {
          autoAlpha: 1,
        })
        .set("[data-intro-title] span", { autoAlpha: 1 });
    } else {
      introTl
        .to(bus.stars, { opacity: 1, duration: 3.2 }, 0.4)
        .to(bus.offset, { y: 5, z: 46, duration: 5.5, ease: "power1.inOut" }, 0)
        .fromTo(
          "[data-intro-cap]",
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 1 },
          1.1
        )
        .fromTo(
          "[data-intro-title] span",
          { autoAlpha: 0, y: "0.65em" },
          { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.04, ease: "power3.out" },
          1.5
        )
        .fromTo(
          "[data-intro-sub]",
          { autoAlpha: 0, letterSpacing: "0.7em" },
          { autoAlpha: 1, letterSpacing: "0.34em", duration: 1.2 },
          2.7
        )
        .fromTo(
          "[data-intro-cta]",
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.8 },
          3.2
        )
        .fromTo("[data-intro-hint]", { autoAlpha: 0 }, { autoAlpha: 0.55, duration: 0.8 }, 3.7);
    }

    /* ---------------- HUD refs ---------------- */
    const counterEl = document.querySelector<HTMLElement>("[data-hud-counter]");
    const fillEl = document.querySelector<HTMLElement>("[data-hud-fill]");
    const hintEl = document.querySelector<HTMLElement>("[data-hud-hint]");
    let lastLabel = "";
    const hudUpdate = (p: number) => {
      if (fillEl) fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
      const f = bus.scrollFocus.value;
      let label = "CORE";
      if (p > 0.84) label = "ALL SYSTEMS";
      else if (f >= 0.55) label = `0${Math.round(f)} / 08`;
      if (label !== lastLabel) {
        lastLabel = label;
        if (counterEl) counterEl.textContent = label;
      }
      if (hintEl) hintEl.style.opacity = p < 0.015 ? "1" : "0";
    };

    /* ---------------- pinned journey timeline ---------------- */
    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: {
        trigger: "#journey",
        start: "top top",
        end: "bottom bottom",
        scrub: reduced ? true : 1,
        pin: "#journey-stage",
        anticipatePin: 1,
        onUpdate: (self) => hudUpdate(self.progress),
      },
    });
    bus.journeyST = tl.scrollTrigger as unknown as { start: number; end: number } | null;

    /* Act I — enter the universe, approach the core (0 → 1.0) */
    tl.to(bus.offset, { x: 0, y: 2.2, z: 15, duration: 1.0 }, 0);
    tl.fromTo(
      "[data-panel='core']",
      { autoAlpha: 0, y: 30 },
      { autoAlpha: 1, y: 0, duration: 0.35 },
      0.12
    );
    tl.to("[data-panel='core']", { autoAlpha: 0, y: -24, duration: 0.25 }, 0.8);

    /* Act II — orbit the core, eight worlds materialize (1.0 → 2.2) */
    tl.to(bus.offset, { x: 11, y: 4.5, z: 12, duration: 0.6 }, 1.0);
    tl.to(bus.offset, { x: -10, y: 5.5, z: -14, duration: 0.6 }, 1.6);
    tl.fromTo(
      "[data-panel='worlds']",
      { autoAlpha: 0, y: 30 },
      { autoAlpha: 1, y: 0, duration: 0.3 },
      1.12
    );
    tl.to("[data-panel='worlds']", { autoAlpha: 0, y: -24, duration: 0.25 }, 2.0);
    for (let i = 1; i <= 8; i++) {
      const rv = { v: 0 };
      tl.to(
        rv,
        {
          v: 1,
          duration: 0.35,
          ease: "back.out(1.6)",
          onUpdate: () => {
            bus.reveal[i] = rv.v;
          },
        },
        1.25 + i * 0.09
      );
    }

    /* Acts III–X — travel through the eight technology worlds */
    TECHS.forEach((tech, idx) => {
      const i = idx + 1;
      const at = P_START + idx * SEG;
      const [ox, oy, oz] = tech.camOffset;
      const panel = `[data-panel='${i}']`;

      tl.to(bus.scrollFocus, { value: i, duration: 0.32 }, at);
      tl.to(bus.offset, { x: ox, y: oy, z: oz, duration: 0.5 }, at);
      if (!reduced) {
        tl.set(bus, { shake: 0.24 }, at);
        tl.to(bus, { shake: 0, duration: 0.45, ease: "power2.out" }, at);
      }

      tl.to(panel, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power3.out" }, at + 0.16);
      tl.fromTo(
        `${panel} [data-mfill]`,
        { width: "0%" },
        {
          width: (_j: number, el: Element) =>
            ((el as HTMLElement).dataset.w || "90") + "%",
          duration: 0.4,
          stagger: 0.05,
          ease: "power2.out",
        },
        at + 0.22
      );
      tl.to(panel, { autoAlpha: 0, y: -28, duration: 0.18 }, at + 0.74);
    });

    /* Act XI — dramatic pullback reveals the whole universe (9.8 → 12) */
    tl.to(bus.scrollFocus, { value: 0, duration: 0.5 }, 9.8);
    tl.to(bus.offset, { x: 0, y: 24, z: 52, duration: 1.6 }, 9.9);
    tl.fromTo(
      "[data-panel='end']",
      { autoAlpha: 0, y: 40 },
      { autoAlpha: 1, y: 0, duration: 0.4 },
      10.5
    );

    /* ---------------- ecosystem: universe collapses into the core ---------------- */
    gsap.to(bus.offset, {
      x: 0,
      y: 1.4,
      z: 8.5,
      scrollTrigger: {
        trigger: "#eco",
        start: "top bottom",
        end: "top 15%",
        scrub: reduced ? true : 1,
      },
    });
    gsap.to(bus.scrollFocus, {
      value: 0,
      scrollTrigger: {
        trigger: "#eco",
        start: "top bottom",
        end: "top 15%",
        scrub: reduced ? true : 1,
      },
    });

    const ecoTl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: { trigger: "#eco", start: "top 72%", once: true },
    });
    ecoTl
      .fromTo(
        "[data-eco] [data-eline]",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.1, stagger: 0.07 },
        0
      )
      .fromTo(
        "[data-eco] [data-enode]",
        { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%" },
        { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.06 },
        0.35
      )
      .fromTo(
        "[data-eco-core]",
        { autoAlpha: 0, scale: 0.5, transformOrigin: "50% 50%" },
        { autoAlpha: 1, scale: 1, duration: 0.7 },
        0.1
      )
      .fromTo(
        "[data-eco-ring]",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.4 },
        0.5
      );

    /* generic reveals */
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 34 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 84%", once: true },
        }
      );
    });

    /* ---------------- innovation dashboard ---------------- */
    const dashTl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: { trigger: "#dash", start: "top 74%", once: true },
    });
    gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((tile, ti) => {
      const at = ti * 0.09;
      dashTl.fromTo(tile, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7 }, at);
      const countEl = tile.querySelector<HTMLElement>("[data-count]");
      if (countEl) {
        const end = parseFloat(countEl.dataset.count || "0");
        const obj = { v: 0 };
        dashTl.to(
          obj,
          {
            v: end,
            duration: 1.5,
            onUpdate: () => {
              countEl.textContent = `+${Math.round(obj.v)}%`;
            },
          },
          at + 0.15
        );
      }
      const bar = tile.querySelector<HTMLElement>("[data-dbar]");
      if (bar) {
        dashTl.fromTo(
          bar,
          { width: "0%" },
          { width: (bar.dataset.w || "90") + "%", duration: 1.3 },
          at + 0.2
        );
      }
      const spark = tile.querySelector<SVGPathElement>("[data-spark]");
      if (spark) {
        dashTl.fromTo(
          spark,
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.4 },
          at + 0.25
        );
      }
    });

    /* ---------------- mission word cascade ---------------- */
    const missionEl = document.querySelector<HTMLElement>("[data-mission]");
    if (missionEl) {
      const words = (missionEl.textContent || "").trim().split(/\s+/);
      missionEl.innerHTML = words.map((w) => `<span class="mword">${w}</span>`).join("");
      gsap.fromTo(
        missionEl.querySelectorAll(".mword"),
        { opacity: 0.12, y: 10 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.045,
          ease: "none",
          scrollTrigger: {
            trigger: "#mission",
            start: "top 70%",
            end: "bottom 62%",
            scrub: reduced ? true : 0.6,
          },
        }
      );
    }
    gsap.utils.toArray<HTMLElement>("[data-mline]").forEach((el, i) => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 44 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          delay: i * 0.12,
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        }
      );
    });

    /* ---------------- finale: pull back to the full universe ---------------- */
    gsap.to(bus.offset, {
      x: 0,
      y: 26,
      z: 58,
      scrollTrigger: {
        trigger: "#finale",
        start: "top bottom",
        end: "top 18%",
        scrub: reduced ? true : 1,
      },
    });
    gsap.utils.toArray<HTMLElement>("[data-fline]").forEach((el, i) => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 50 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.1,
          ease: "power3.out",
          delay: i * 0.14,
          scrollTrigger: { trigger: "#finale", start: "top 62%", once: true },
        }
      );
    });

    /* ---------------- HUD dims over corporate space ---------------- */
    ["#eco", "#dash", "#mission"].forEach((sel) => {
      ScrollTrigger.create({
        trigger: sel,
        start: "top 80%",
        end: "bottom 20%",
        onToggle: (self) =>
          gsap.to("[data-hud-root]", {
            opacity: self.isActive ? 0.22 : 1,
            duration: 0.5,
            overwrite: "auto",
          }),
      });
    });

    /* refreshed mid-page → skip the opening */
    if (window.scrollY > 60) enterUniverse(true);
  }, root);

  return ctx;
}
