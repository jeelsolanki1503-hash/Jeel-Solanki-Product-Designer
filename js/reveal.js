// Scroll reveal, in the same motion language as the banner entrance:
//   - section headings reveal word by word, each word sliding up out of a mask
//   - cards and their key parts rise in one after another, in reading order
//     (left before right, top before bottom), as they scroll into view
//
// Some cards are frames for several parts (the AI section, Experience,
// Education); there the frame shows and its parts rise in turn inside it.
// Only things below the first screen are hidden, so nothing flashes on load.
// Headings get their original text back once revealed. Reduced motion: off.

import { splitWords } from "./intro.js";

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Frames whose parts reveal instead of the frame itself
const FRAMES = ".hero, .site-footer, .ai-strip, .exp, .edu--all";
// Parts inside those frames (and a few loose blocks) that rise in turn
const PARTS = [
  ".ai-strip__head",
  ".ai-built .proto",
  ".ai-lower > .ai-block",
  ".exp .tl__item",
  ".edu--all .edu__id",
  ".edu--all .edu__work",
  ".about__photo",
  ".cta__list > li", // footer: the three ways to get in touch, one by one
  ".site-footer .foot", // footer: the name and "Back to top" bar
].join(", ");
const HEADINGS = ".section-head h2, .gallery__title, .scene__content .cta__title";

const STEP = 140; // ms between items that arrive together
const MAX_STAGGER = 700;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Resolves once the pictures inside `el` are loaded and decoded. */
function pictureReady(el) {
  const jobs = [];
  el.querySelectorAll(".media > img").forEach((img) => {
    if (img.complete && img.naturalWidth) jobs.push(img.decode ? img.decode().catch(() => {}) : null);
    else jobs.push(new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); }));
  });
  // looping-video thumbnails report when their still poster is ready
  el.querySelectorAll(".media").forEach((m) => m._ready && jobs.push(m._ready));
  return Promise.all(jobs);
}

/**
 * @param main   the page
 * @param start  resolves when reveals may begin (after the banner entrance),
 *               so things on the first screen follow the banner instead of
 *               animating unseen behind the loading screen
 */
export function initReveal(main, start = Promise.resolve()) {
  if (!("IntersectionObserver" in window) || reduce()) return;

  // everything except the banner, including what is on the first screen
  const cells = [...main.querySelectorAll(".cell")].filter((c) => !c.matches(FRAMES) && !c.closest(".hero"));
  const units = [...cells, ...main.querySelectorAll(PARTS)];

  const io = new IntersectionObserver(
    (entries) => {
      const arriving = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!arriving.length) return;
      // reading order: rows first (within 40px counts as one row), then left to right
      const pos = new Map(arriving.map((el) => [el, el.getBoundingClientRect()]));
      arriving.sort((a, b) => {
        const ra = pos.get(a), rb = pos.get(b);
        const row = Math.round(ra.top / 40) - Math.round(rb.top / 40);
        return row || ra.left - rb.left;
      });
      arriving.forEach((el) => io.unobserve(el));
      // A card waits (briefly) for its picture, so it never rises with an
      // empty frame that then pops in mid-motion. The whole group waits
      // together, so left-before-right still holds. Never more than 0.8s.
      Promise.race([Promise.all(arriving.map(pictureReady)), wait(800)]).then(() =>
        requestAnimationFrame(() =>
          arriving.forEach((el, i) => {
            el.style.setProperty("--reveal-delay", `${Math.min(i * STEP, MAX_STAGGER)}ms`);
            el.classList.add("is-in");
          })
        )
      );
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
  );
  units.forEach((el) => el.classList.add("reveal"));
  // begin once the banner is in (or after 6s at the latest, whatever happens)
  const begin = Promise.race([start, wait(6000)]);
  begin.then(() => units.forEach((el) => io.observe(el)));

  // The last things on the page can't scroll any higher than the bottom of
  // the screen, so once the end is reached, reveal whatever is still waiting
  // and on screen (in reading order, like everything else)
  const atEnd = () => {
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
    const waiting = units.filter((el) => !el.classList.contains("is-in") && el.getBoundingClientRect().top < window.innerHeight);
    waiting.forEach((el, i) => {
      el.style.setProperty("--reveal-delay", `${Math.min(i * STEP, MAX_STAGGER)}ms`);
      el.classList.add("is-in");
      io.unobserve(el);
    });
    if (units.every((el) => el.classList.contains("is-in"))) window.removeEventListener("scroll", atEnd);
  };
  window.addEventListener("scroll", atEnd, { passive: true });

  // ---- headings: word by word ------------------------------------------------
  const headings = [...main.querySelectorAll(HEADINGS)];
  const hio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const h = e.target;
        hio.unobserve(h);
        h.classList.add("is-in");
        const n = h._split?.words.length || 0;
        window.setTimeout(() => {
          h._split?.restore();
          h.classList.remove("wsplit", "is-in");
        }, 1300 + n * 70);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.4 }
  );
  headings.forEach((h) => {
    const split = splitWords(h);
    split.words.forEach((w, i) => w.style.setProperty("--wd", `${i * 70}ms`));
    h._split = split;
    h.classList.add("wsplit");
  });
  begin.then(() => headings.forEach((h) => hio.observe(h)));
}
