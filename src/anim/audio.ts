import { useStore } from "../state/store";

/**
 * Ambient universe audio — YouTube track played through a hidden 1px iframe
 * (music only, no visible video). Browsers forbid audible autoplay before a
 * user gesture, so playback is attempted on load and guaranteed on the first
 * pointer/key interaction (the ENTER THE UNIVERSE click).
 */

const VIDEO_ID = "LZY0-ccz2-w";

let player: any = null;
let apiPromise: Promise<any> | null = null;
let wired = false;
let playingOnce = false;

function loadApi(): Promise<any> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const w = window as any;
    if (w.YT?.Player) {
      resolve(w.YT);
      return;
    }
    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev();
      resolve(w.YT);
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  });
  return apiPromise;
}

function createPlayer(): Promise<any> {
  if (player) return Promise.resolve(player);
  return loadApi().then(
    (YT) =>
      new Promise((resolve) => {
        const holder = document.createElement("div");
        Object.assign(holder.style, {
          position: "fixed",
          bottom: "0",
          right: "0",
          width: "1px",
          height: "1px",
          opacity: "0",
          pointerEvents: "none",
          overflow: "hidden",
          zIndex: "0",
        } as CSSStyleDeclaration);
        document.body.appendChild(holder);

        player = new YT.Player(holder, {
          width: 1,
          height: 1,
          videoId: VIDEO_ID,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            loop: 1,
            playlist: VIDEO_ID,
          },
          events: {
            onReady: () => {
              try {
                player.setVolume(42);
              } catch {
                /* noop */
              }
              resolve(player);
            },
            onStateChange: (e: any) => {
              if (e.data === YT.PlayerState.ENDED) {
                try {
                  player.playVideo();
                } catch {
                  /* noop */
                }
              }
              if (e.data === YT.PlayerState.PLAYING) {
                playingOnce = true;
                let muted = false;
                try {
                  muted = !!player.isMuted();
                } catch {
                  /* noop */
                }
                useStore.getState().set({ audioOn: !muted, audioBlocked: false });
              }
              if (e.data === YT.PlayerState.PAUSED) {
                useStore.getState().set({ audioOn: false });
              }
            },
            onPlayerError: () => {
              useStore.getState().set({ audioBlocked: true });
            },
          },
        });
      })
  );
}

export async function startAudio(): Promise<void> {
  if (playingOnce) return;
  try {
    const p = await createPlayer();
    const r: any = p.playVideo?.();
    if (r && typeof r.catch === "function") {
      r.catch(() => {
        /* autoplay blocked — the gesture fallback will retry */
      });
    }
  } catch {
    /* noop */
  }
}

export function toggleAudio(): void {
  if (!player) {
    startAudio();
    return;
  }
  try {
    if (player.isMuted()) {
      player.unMute();
      player.playVideo();
      useStore.getState().set({ audioOn: true });
    } else {
      player.mute();
      useStore.getState().set({ audioOn: false });
    }
  } catch {
    /* noop */
  }
}

/** Try immediately on load; guarantee start on the first user gesture. */
export function initAudioAutoplay(): void {
  if (wired) return;
  wired = true;
  startAudio();
  const onGesture = () => startAudio();
  window.addEventListener("pointerdown", onGesture, { passive: true });
  window.addEventListener("keydown", onGesture);
}
