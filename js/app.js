// Entry: theme, shell, screen, router, and the small delights.

import { el, toast } from "./components.js";
import { renderTopbar, renderTabbar, setActiveNav, onBreakpoint, initHeaderPeek } from "./layout.js";
import { initRouter } from "./router.js";
import { homeScreen } from "./screens.js";
import { nav, work, contact } from "./data.js";
import { musicToggle } from "./music.js";
import { createThemeToggle } from "./theme.js";
import { initCursor } from "./cursor.js";
import { goTo } from "./transition.js";
import { initParallax } from "./parallax.js";
import { prepareIntro } from "./intro.js";
import { initReveal } from "./reveal.js";

/* ---- Theme: OS preference by default, visitor override persisted ---------- */
const theme = createThemeToggle();

// Case studies that have their own page; the rest announce "coming soon"
const CASE_PAGES = {
  itr: { href: "itr.html", label: "ITR" },
  groww: { href: "groww.html", label: "Groww" },
  inaara: { href: "inaara.html", label: "INAARA" },
  apollo: { href: "apollo.html", label: "Apollo 24|7" },
};

// Arriving back from a case study: keep the welcome short
let returning = false;
try {
  returning = sessionStorage.getItem("pt") === "1";
  sessionStorage.removeItem("pt");
} catch (e) {
  returning = false;
}

/* ---- Mount ----------------------------------------------------------------- */
const shell = document.getElementById("app");
const main = el("main", { class: "bento", id: "main", tabindex: "-1", "data-app-root": "" }, homeScreen());

shell.replaceChildren(renderTopbar({ nav, themeNode: theme.node, musicNode: musicToggle(contact.music) }), main);
document.body.append(renderTabbar({ nav }));
onBreakpoint();
initHeaderPeek();

/* ---- Router ----------------------------------------------------------------- */
const allWork = [...work.featured, ...work.more];
initRouter({
  onSection: setActiveNav,
  onCase: (id) => {
    if (CASE_PAGES[id]) {
      goTo(CASE_PAGES[id].href, CASE_PAGES[id].label);
      return;
    }
    const item = allWork.find((w) => w.id === id);
    const name = item ? (item.name || item.title).split(",")[0] : "This";
    toast(`${name} case study coming soon. It’s being written up!`, { iconName: "pencil" });
  },
});

/* ---- Scroll reveal: headings word by word, cards one after another ------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
// reveals begin once the banner has risen in, so whatever shares the first
// screen with it follows the banner instead of animating behind the loader
let startReveal;
const revealStart = new Promise((r) => (startReveal = r));
initReveal(main, revealStart);

/* ---- Soft parallax: depth inside frames and in background layers ---------- */
initParallax(main);

/* ---- Banner entrance: page rises, words slide up as the loader lifts ------- */
const intro = prepareIntro(main);

/* ---- Loading screen: hold briefly so the bloom reads, then lift ------------ */
const loader = document.getElementById("loader");
if (loader) {
  // ms since navigation start; a returning visitor only gets a short hello
  const minShow = reduceMotion.matches ? 0 : returning ? 450 : 1400;
  let lifted = false;
  const lift = () => {
    if (lifted) return;
    lifted = true;
    const wait = Math.max(0, minShow - performance.now());
    window.setTimeout(() => {
      loader.classList.add("is-done");
      // the banner moves together with the loading screen lifting away
      window.setTimeout(intro.play, 120);
      window.setTimeout(startReveal, 1100);
      window.setTimeout(() => loader.remove(), 1300);
    }, wait);
  };
  if (document.readyState === "complete") lift();
  else {
    window.addEventListener("load", lift, { once: true });
    window.setTimeout(lift, 3500); // slow connection: never hold people here for long
  }
} else {
  intro.play();
  window.setTimeout(startReveal, 900);
}

/* ---- Custom cursor (shared with the case study pages) ------------------- */
initCursor();
