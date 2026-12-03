// Background music: quiet, off by default, never in the way.
// - The button only appears once the track file is found.
// - Music starts only when the visitor turns it on.
// - Soft volume with a gentle fade in and out.
// - Pauses while the tab is hidden; remembers the visitor's choice.

import { el, iconEl } from "./components.js";
import { store } from "./store.js";

const VOLUME = 0.28;
const FADE_MS = 1800;

export function musicToggle(src) {
  const btn = el("button", {
    class: "theme-switch music-switch",
    type: "button",
    role: "switch",
    "aria-label": "Background music",
  });
  btn.hidden = true;
  if (!src) return btn;

  let audio = null;
  let on = false;
  let fadeId = 0;

  // Same record icon either way: ink when off; amber, with the disc slowly
  // turning, while music plays
  btn.append(iconEl("music"));
  const render = () => {
    btn.setAttribute("aria-checked", String(on));
    btn.title = on ? "Turn music off" : "Play soft background music";
    btn.classList.toggle("is-on", on);
  };

  const ensureAudio = () => {
    if (!audio) {
      audio = new Audio(src);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;
    }
    return audio;
  };

  // Start fetching the track as soon as someone shows intent (hover or
  // keyboard focus), so the first click plays straight away
  const warm = () => ensureAudio();
  btn.addEventListener("pointerenter", warm, { once: true });
  btn.addEventListener("focus", warm, { once: true });

  // Ease the volume to a target, then optionally run done (e.g. pause).
  // A timer (not animation frames, which browsers can pause) drives it, and
  // the last step always lands exactly on the target.
  const fadeTo = (target, done) => {
    const a = ensureAudio();
    const id = ++fadeId;
    const from = a.volume;
    const start = performance.now();
    const tick = () => {
      if (id !== fadeId) return;
      const t = Math.min(1, (performance.now() - start) / FADE_MS);
      a.volume = Math.min(1, Math.max(0, from + (target - from) * (1 - Math.pow(1 - t, 3))));
      if (t < 1) window.setTimeout(tick, 30);
      else if (done) done();
    };
    tick();
  };

  const play = (retry = true) => {
    const a = ensureAudio();
    const p = a.play();
    fadeTo(VOLUME);
    if (p && p.catch) {
      p.catch(() => {
        if (!on) return;
        // First attempt refused (e.g. still loading): reload once and retry
        if (retry) {
          a.load();
          play(false);
          return;
        }
        // Still refused: show it as off, so the button never lies
        on = false;
        render();
      });
    }
  };

  const pause = () => {
    if (audio) fadeTo(0, () => audio.pause());
  };

  btn.addEventListener("click", (e) => {
    // A mouse click shouldn't leave the keyboard focus ring behind
    if (e.detail > 0) btn.blur();
    on = !on;
    render();
    store.set("music", on ? "on" : "off");
    if (on) play();
    else pause();
  });

  // Quiet while the tab is in the background, back when it returns
  document.addEventListener("visibilitychange", () => {
    if (!on || !audio) return;
    if (document.hidden) audio.pause();
    else play();
  });

  render();
  if (window.fetch) {
    fetch(src, { method: "HEAD" })
      .then((r) => {
        if (r.ok) btn.hidden = false;
      })
      .catch(() => {});
  }

  return btn;
}
