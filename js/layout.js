// Shell renderer: top bar (md+ links) and bottom tab bar (<md), both driven
// by the same nav data. Also exposes a breakpoint hook.

import { el, iconEl, sunflowerEl } from "./components.js";

const BREAKPOINTS = { sm: 480, md: 768, lg: 1024, xl: 1280, "2xl": 1536 };

/** Calls fn(name) now and whenever the active breakpoint changes. */
export function onBreakpoint(fn) {
  const names = Object.keys(BREAKPOINTS);
  const queries = names.map((n) => window.matchMedia(`(min-width: ${BREAKPOINTS[n]}px)`));
  const current = () => {
    let name = "xs";
    queries.forEach((q, i) => {
      if (q.matches) name = names[i];
    });
    return name;
  };
  const notify = () => {
    const name = current();
    document.documentElement.dataset.bp = name;
    fn?.(name);
  };
  queries.forEach((q) => q.addEventListener("change", notify));
  notify();
}

export function renderTopbar({ nav, themeNode, musicNode = null }) {
  const links = nav
    .filter((n) => n.inTopbar)
    .map((n) => el("li", {}, el("a", { class: "nav-link", href: `#${n.id}`, "data-nav": n.id, text: n.label })));

  return el(
    "div",
    { class: "topbar-wrap", "data-app-root": "" },
    el(
      "header",
      { class: "cell topbar" },
      el("a", { class: "brand", href: "#top", "aria-label": "Jeel Solanki, back to top" }, sunflowerEl(), el("span", { text: "Jeel Solanki" })),
      el("nav", { class: "topbar__nav", "aria-label": "Primary" }, el("ul", { class: "nav-list", role: "list" }, links)),
      el("div", { class: "topbar__actions" }, musicNode, themeNode)
    )
  );
}

export function renderTabbar({ nav }) {
  return el(
    "nav",
    { class: "tabbar", "aria-label": "Sections", "data-app-root": "" },
    el(
      "ul",
      { class: "tabbar__list", role: "list" },
      nav.filter((n) => n.inTabbar !== false).map((n) =>
        el("li", {}, el("a", { class: "tab", href: `#${n.id}`, "data-nav": n.id, "aria-label": n.label }, iconEl(n.icon), el("span", { "aria-hidden": "true", text: n.tab })))
      )
    )
  );
}

/** Phones held sideways: the sticky header slides away while reading down and
    comes back on the first scroll up, so the menu is always one flick away. */
export function initHeaderPeek() {
  const bar = document.querySelector(".topbar-wrap");
  if (!bar) return;
  let last = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const y = Math.max(0, window.scrollY);
      if (Math.abs(y - last) < 6) return;
      bar.classList.toggle("is-away", y > last && y > 80);
      last = y;
    },
    { passive: true }
  );
  bar.addEventListener("focusin", () => bar.classList.remove("is-away"));
}

/** Marks the active section in both navs. */
export function setActiveNav(id) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === id) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
