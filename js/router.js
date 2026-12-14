// Single-page router.
//  - Nav links ("#work", "#about" ...) smooth-scroll to their section without
//    writing the hash into the URL, so a refresh always starts at the top.
//  - "#/work/<id>" is a case study route. Pages are not built yet, so the
//    handler announces it (no dead clicks).

const clearHash = () => {
  if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
};

export function initRouter({ onSection, onCase }) {
  const sections = [...document.querySelectorAll("[data-section]")];

  // A refresh lands on the hero, never mid-page: stop the browser restoring
  // the old scroll position and drop any leftover section hash.
  // "instant" overrides the page's smooth scroll-behavior; repeating it on
  // load/pageshow beats any late restore or fragment jump by the browser.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  // Coming back from a case study ("All work"): land on that section instead
  const initial = window.location.hash.slice(1);
  let returning = false;
  try {
    returning = sessionStorage.getItem("pt-return") === "1";
    sessionStorage.removeItem("pt-return");
  } catch (e) {
    returning = false;
  }
  // The browser's Back button returns to the exact spot that was left.
  let backY = null;
  try {
    if (performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
      backY = parseInt(sessionStorage.getItem("home-y"), 10) || null;
    }
  } catch (e) {
    backY = null;
  }
  window.addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem("home-y", String(Math.round(window.scrollY)));
    } catch (e) {
      /* storage may be blocked */
    }
  });
  const toTop = () => {
    clearHash();
    const back = returning && /^[\w-]+$/.test(initial) && document.getElementById(initial);
    if (back) {
      const target = back.querySelector?.(".section-head--bare h2") || back;
      target.scrollIntoView({ behavior: "instant" });
      return;
    }
    window.scrollTo({ top: backY || 0, left: 0, behavior: "instant" });
  };
  toTop();
  // On slow connections the page opens before "load" fires: once the visitor
  // has started reading, the late jump is skipped.
  let touched = false;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((t) =>
    window.addEventListener(t, () => (touched = true), { once: true, passive: true })
  );
  window.addEventListener("load", () => touched || toTop(), { once: true });


  // Scrollspy: the active section is the last one (in page order) whose top
  // has passed 40% of the viewport. Works for nested blocks too (AI sits
  // inside Work and comes after it, so it wins once its top is reached).
  let queued = false;
  let current = null;
  const spy = () => {
    queued = false;
    const line = window.innerHeight * 0.4;
    let active = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= line) active = s;
    // At the very bottom, the last section is active even if it is short
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = sections[sections.length - 1];
    if (active && active.dataset.section !== current) {
      current = active.dataset.section;
      onSection(current);
    }
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(spy);
    }
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });
  spy();

  const smooth = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("click", (e) => {
    // Case links: announce, never jump.
    const caseLink = e.target.closest("a[data-case]");
    if (caseLink) {
      e.preventDefault();
      onCase(caseLink.dataset.case, caseLink);
      return;
    }

    // In-page section links: scroll there, keep the URL clean.
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = link.getAttribute("href").slice(1);
    if (!id || id === "main") return; // the skip link keeps its native focus jump
    const section = id === "top" ? document.body : document.getElementById(id);
    if (!section) return;
    // A boxless heading (e.g. "Selected works") has breathing room above it;
    // land on the heading itself so that gap scrolls out of view.
    const target = section.querySelector?.(".section-head--bare h2") || section;
    e.preventDefault();
    if (id === "top") window.scrollTo({ top: 0, behavior: smooth() ? "smooth" : "auto" });
    else target.scrollIntoView({ behavior: smooth() ? "smooth" : "auto" });
  });

  // Someone typing a case hash by hand still gets the friendly note.
  window.addEventListener("hashchange", () => {
    const m = decodeURIComponent(window.location.hash.slice(1)).match(/^\/work\/([\w-]+)$/);
    if (m) onCase(m[1]);
    clearHash();
  });
}
