import * as THREE from "three";

/**
 * Mutable, non-reactive animation bus.
 * GSAP writes into these values; the Three.js frame loop reads them every frame.
 * Keeping this outside React avoids re-renders inside the animation loop.
 */

function mq(query: string): boolean {
  return typeof window !== "undefined" && window.matchMedia(query).matches;
}

export const QUALITY = {
  mobile: mq("(max-width: 820px)"),
  reduced: mq("(prefers-reduced-motion: reduce)"),
  lowPower:
    typeof navigator !== "undefined" && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency <= 4
      : false,
};
QUALITY.lowPower = QUALITY.lowPower || QUALITY.mobile;
export const POST_FX = !QUALITY.mobile && !QUALITY.reduced;

export const bus = {
  /** camera offset from current focus target (written by GSAP timelines) */
  offset: { x: 0, y: 7, z: 92 },
  /** scroll-driven focus: 0 = core, 1..8 = planets (fractional blends between worlds) */
  scrollFocus: { value: 0 },
  /** manual click-to-planet override */
  manual: { focus: 1, blend: 0 },
  manualOffset: { x: 3.4, y: 1.7, z: 6.6 },
  /** camera shake amplitude (decays in the frame loop) */
  shake: 0,
  /** global star/dust opacity for the intro reveal */
  stars: { opacity: 0 },
  /** per-world reveal scale 0..1 (index 0 = core, always 1) */
  reveal: [1, 0, 0, 0, 0, 0, 0, 0, 0] as number[],
  /** world-space positions, index 0 = core */
  planetWorld: Array.from({ length: 9 }, () => new THREE.Vector3()),
  radii: [2.2, 1.25, 1.45, 1.2, 1.3, 1.15, 1.35, 1.25, 1.3] as number[],
  /** slow-down factor applied to all orbits when a world is emphasized */
  slowFactor: 1,
  /** normalized mouse position for parallax */
  mouse: { x: 0, y: 0 },
  /** reference to the pinned journey ScrollTrigger (set by the animation layer) */
  journeyST: null as unknown as { start: number; end: number } | null,
};

/** simulation state driven by the play / pause / speed controls */
export const motion = {
  playing: true,
  speed: 1,
  current: 1,
};

/** time constant for camera damping (lower = dreamier) */
export const DAMP = QUALITY.reduced ? 16 : 2.7;
