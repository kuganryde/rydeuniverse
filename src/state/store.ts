import { create } from "zustand";
import gsap from "gsap";
import { bus, motion, QUALITY } from "./bus";

interface State {
  ready: boolean;
  entered: boolean;
  /** index (1..8) of the planet in manual focus mode, or null */
  manual: number | null;
  hovered: number | null;
  playing: boolean;
  speed: number;
  audioOn: boolean;
  audioBlocked: boolean;
  set: (p: Partial<State>) => void;
  setManual: (i: number | null) => void;
  setPlaying: (p: boolean) => void;
  setSpeed: (s: number) => void;
}

export const useStore = create<State>((set, get) => ({
  ready: false,
  entered: false,
  manual: null,
  hovered: null,
  playing: true,
  speed: 1,
  audioOn: false,
  audioBlocked: false,
  set: (p) => set(p),

  setManual: (i) => {
    const reduced = QUALITY.reduced;
    if (i != null) {
      bus.manual.focus = i;
      gsap.to(bus.manual, {
        blend: 1,
        duration: reduced ? 0 : 1.25,
        ease: "power3.inOut",
        overwrite: "auto",
      });
      if (!reduced) bus.shake = Math.max(bus.shake, 0.16);
      set({ manual: i, hovered: null });
    } else {
      gsap.to(bus.manual, {
        blend: 0,
        duration: reduced ? 0 : 0.85,
        ease: "power2.inOut",
        overwrite: "auto",
        onComplete: () => set({ manual: null }),
      });
    }
  },

  setPlaying: (p) => {
    motion.playing = p;
    set({ playing: p });
  },
  setSpeed: (s) => {
    motion.speed = s;
    set({ speed: s });
  },
}));

export const getState = () => useStore.getState();
