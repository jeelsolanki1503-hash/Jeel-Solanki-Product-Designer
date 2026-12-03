// DOM builders for every reusable UI piece. Styles live in components.css.

import { icon } from "./icons.js";
import { site } from "./data.js";

let uid = 0;
export const nextId = (prefix = "id") => `${prefix}-${(uid += 1)}`;

/** Minimal hyperscript helper. */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key === "vars") {
      for (const [name, v] of Object.entries(value)) node.style.setProperty(name, v);
    } else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else node.setAttribute(key, value === true ? "" : value);
  }
  append(node, children);
  return node;
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/** Parses an SVG string into an element. */
export function svg(markup) {
  const tpl = document.createElement("template");
  tpl.innerHTML = markup.trim();
  return tpl.content.firstElementChild;
}

export const iconEl = (name) => svg(icon(name));

/** The painted sunflower. `spin` gives it the slow 48s turn. */
export function sunflowerEl({ spin = false, className = "" } = {}) {
  return el("img", {
    class: `sunflower${spin ? " sunflower--spin" : ""} ${className}`.trim(),
    src: site.sunflower,
    alt: "",
    width: "64",
    height: "64",
    decoding: "async",
    draggable: "false",
  });
}

/** Inline markup: "**bold**" -> <strong>, "__note__" -> amber italic <em>. */
export function rich(text) {
  return String(text)
    .split(/(\*\*[^*]+\*\*|__[^_]+__)/g)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith("**")) return el("strong", { text: part.slice(2, -2) });
      if (part.startsWith("__")) return el("em", { class: "hl", text: part.slice(2, -2) });
      return part;
    });
}

/* ---- Buttons ------------------------------------------------------------- */

export function button({ label, variant = "primary", iconName, iconAfter, size, href, onClick, attrs = {} }) {
  const cls = ["btn", `btn--${variant}`, size === "lg" && "btn--lg"].filter(Boolean).join(" ");
  const kids = [iconName && iconEl(iconName), el("span", { text: label }), iconAfter && iconEl(iconAfter)];
  if (href) return el("a", { class: cls, href, onClick, ...attrs }, kids);
  return el("button", { class: cls, type: "button", onClick, ...attrs }, kids);
}

export function iconButton({ name, label, onClick, filled = false, href, attrs = {} }) {
  const cls = `icon-btn${filled ? " icon-btn--filled" : ""}`;
  const common = { class: cls, "aria-label": label, title: label, onClick, ...attrs };
  if (href) return el("a", { href, ...common }, iconEl(name));
  return el("button", { type: "button", ...common }, iconEl(name));
}

/* ---- Chips / tags ---------------------------------------------------------- */

export function chips(items, { size, outline, label } = {}) {
  const cls = ["chip", size === "sm" && "chip--sm", outline && "chip--outline"].filter(Boolean).join(" ");
  return el(
    "ul",
    { class: "chips", role: "list", "aria-label": label },
    items.map((t) => el("li", { class: cls, text: t }))
  );
}

export const badge = (text) => el("span", { class: "badge", text });

/* ---- Media: image or warm placeholder, with a loading skeleton ------------ */

/**
 * @param deferred  don't request the image yet: it keeps its address in
 *                  data-src until loadDeferred() is called for its area
 *                  (used by the gallery, so its photos don't compete with
 *                  the opening on a first visit)
 */
export function media({ src, alt = "", className = "", label, iconName = "image", eager = false, deferred = false }) {
  const placeholder = () => {
    const kids = label ? el("span", { class: "media__label", "aria-hidden": "true", text: label }) : iconEl(iconName);
    return el(
      "div",
      { class: `media media--ph ${className}`, role: alt ? "img" : null, "aria-label": alt || null },
      kids
    );
  };
  if (!src) return placeholder();

  const img = el("img", deferred
    ? { "data-src": src, alt, loading: "eager", decoding: "async" }
    : { src, alt, loading: eager ? "eager" : "lazy", decoding: "async" });
  const wrap = el("div", { class: `media is-loading ${className}` }, img);
  img.addEventListener("load", () => wrap.classList.remove("is-loading"), { once: true });
  img.addEventListener("error", () => wrap.replaceWith(placeholder()), { once: true });
  return wrap;
}

/** Start loading the deferred images under `root` (see media({ deferred })). */
export function loadDeferred(root) {
  root.querySelectorAll("img[data-src]").forEach((img) => {
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  });
}

/* ---- Looping video thumbnail ----------------------------------------------- */
// A muted, looping clip that behaves like an image: the poster paints at once,
// the video only downloads once the card is about a third on screen, plays
// while visible and pauses when it scrolls away or the tab is hidden. With
// reduced motion or Save-Data on, visitors keep the still poster and the clip
// is never fetched.

const stillOnly = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData === true;

const loopClips = new Set();
let clipObserver = null;

function watchClip(video) {
  if (!("IntersectionObserver" in window)) return;
  clipObserver ??= new IntersectionObserver(
    (entries) => {
      for (const { target: v, isIntersecting, intersectionRatio } of entries) {
        v._visible = isIntersecting && intersectionRatio >= 0.35;
        syncClip(v);
      }
    },
    { threshold: [0, 0.35] }
  );
  clipObserver.observe(video);
  loopClips.add(video);
}

function syncClip(v) {
  const run = v._visible && !document.hidden && !stillOnly();
  // If the card is still rising in, start the clip only once it has landed:
  // starting a video (download + first decode) mid-rise made the rise stutter.
  const card = v.closest(".reveal");
  if (run && card && !card._landed) {
    if (!v._waiting) {
      v._waiting = true;
      const check = () => {
        if (!card.classList.contains("is-in")) return void window.setTimeout(check, 200);
        window.setTimeout(() => {
          card._landed = true;
          v._waiting = false;
          syncClip(v);
        }, 1300);
      };
      check();
    }
    return;
  }
  if (run) {
    if (!v.src) v.src = v.dataset.src; // first time on screen: start loading
    v.play().catch(() => {});
  } else if (!v.paused) {
    v.pause();
  }
}

document.addEventListener("visibilitychange", () => loopClips.forEach(syncClip));
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", () => loopClips.forEach(syncClip));

export function loopVideo({ src, poster, alt = "", className = "" }) {
  const video = el("video", {
    poster,
    "data-src": src,
    muted: true,
    loop: true,
    playsinline: true,
    preload: "none",
    disablepictureinpicture: true,
    "aria-hidden": "true",
    tabindex: "-1",
  });
  video.muted = true; // the attribute alone is not enough for autoplay in some browsers
  const wrap = el("div", { class: `media is-loading ${className}`, role: alt ? "img" : null, "aria-label": alt || null }, video);
  // the poster fades in once it has loaded (same as every other picture);
  // a hidden copy tells us when, since <video> has no poster-load event
  const probe = new Image();
  probe.decoding = "async";
  const ready = () => wrap.classList.remove("is-loading");
  probe.onload = ready;
  probe.onerror = ready;
  probe.src = poster;
  wrap._ready = probe.decode ? probe.decode().catch(() => {}) : Promise.resolve();
  // if the clip fails, fall back to the still poster
  video.addEventListener("error", () => video.replaceWith(el("img", { src: poster, alt: "", decoding: "async" })), { once: true });
  watchClip(video);
  return wrap;
}

/* ---- Section header cell --------------------------------------------------- */

export function sectionHead({ title, id, actions = [], bare = false }) {
  return el(
    "div",
    { class: bare ? "section-head section-head--bare" : "cell cell--tint section-head" },
    el("h2", { id, text: title }),
    actions.length ? el("div", { class: "section-head__actions" }, actions) : null
  );
}

/* ---- Case study card ------------------------------------------------------- */

export function caseCard(item, { className = "", variant } = {}) {
  const body = el(
    "div",
    { class: "case__body" },
    el(
      "div",
      { class: "case__row" },
      el("div", {}, item.name ? el("span", { class: "case__name", text: item.name }) : null, el("h3", { class: "case__title", text: item.title })),
      // Two arrows: on hover the first exits up-right, the second follows in
      el(
        "span",
        { class: "case__arrow", "aria-hidden": "true" },
        el("span", { class: "case__arrow-out" }, iconEl("arrowUpRight")),
        el("span", { class: "case__arrow-in" }, iconEl("arrowUpRight"))
      )
    ),
    item.text ? el("p", { class: "case__text", text: item.text }) : null,
    chips(item.tags, { size: "sm", label: "Tags" }),
    item.badge ? el("div", {}, badge(item.badge)) : null
  );
  // Tags can be called out (e.g. "Vibe-coded prototype" on ITR); one name or a list
  const calledOut = [].concat(item.highlightTag || []);
  [...body.querySelectorAll(".chip")]
    .filter((c) => calledOut.includes(c.textContent))
    .forEach((hit) => {
      hit.classList.add("chip--hl");
      if (item.highlightIcon !== false) hit.prepend(iconEl("sparkle"));
    });
  const thumb = item.anim === "apollo"
    ? apolloThumb(item)
    : item.video
    ? loopVideo({ src: item.video, poster: item.thumb, alt: item.alt || "", className: "case__media" })
    : media({
        src: item.thumb,
        alt: item.alt || "",
        className: "case__media",
        label: item.mono,
        // just below the banner and small: load up front, so a first visit
        // never sees a card rise in with an empty frame
        eager: true,
      });

  const link = el(
    "a",
    {
      class: `case${item.tall ? " case--tall" : ""}${variant === "row" ? " case--row" : ""}`,
      href: `#/work/${item.id}`,
      "data-case": item.id,
    },
    variant === "row" ? el("div", { class: "case__inner" }, thumb, body) : [thumb, body]
  );
  return el("article", { class: `cell ${className}` }, link);
}

/** Apollo card thumbnail: the before and after phones, gently animated in CSS
    (float + a light sweep over the redesign). Sized by height so both phones
    always sit fully inside the 16:9 frame. */
function apolloThumb(item) {
  const phone = (side, src, tag) =>
    el(
      "div",
      { class: `ap-thumb__ph ap-thumb__ph--${side}` },
      el("img", { src, alt: "", decoding: "async", width: 548, height: 1009 }),
      side === "a" ? el("span", { class: "ap-thumb__sheen" }) : null,
      el("span", { class: `ap-thumb__tag ap-thumb__tag--${side}`, text: tag })
    );
  return el(
    "div",
    { class: "media case__media ap-thumb", role: "img", "aria-label": item.alt || "" },
    el(
      "div",
      { class: "ap-thumb__stage" },
      phone("b", "assets/apollo/hero-before.png", "Before"),
      phone("a", "assets/apollo/hero-after.png", "After")
    )
  );
}

/** Project row: small thumbnail on the left, project name over its title. */
export function miniTile(item) {
  return el(
    "li",
    {},
    el(
      "a",
      { class: "mini", href: `#/work/${item.id}`, "data-case": item.id },
      media({ src: item.thumb, alt: item.alt || "", className: "mini__media", iconName: "pencil" }),
      el(
        "span",
        { class: "mini__body" },
        item.name ? el("span", { class: "mini__meta", text: item.name }) : null,
        el("span", { class: "mini__title", text: item.title })
      )
    )
  );
}

/* ---- Recommendation card --------------------------------------------------- */

export function quoteCard(rec) {
  const paras = [].concat(rec.quote || []).filter(Boolean);
  const empty = !paras.length;
  // Every card is the same height; long quotes scroll inside a slim
  // amber scroller, with the name pinned at the bottom.
  return el(
    "figure",
    { class: "cell quote" },
    el("span", { class: "quote__mark", "aria-hidden": "true", text: "“" }),
    el(
      "blockquote",
      { class: `quote__text${empty ? " is-placeholder" : ""}`, tabindex: empty ? null : "0", "aria-label": rec.name ? `Recommendation from ${rec.name}` : null },
      empty ? el("p", { text: "Recommendation quote goes here." }) : paras.map((p) => el("p", { text: p }))
    ),
    personRow(rec)
  );
}

/* Face, name, role and company logo */
function personRow(rec) {
  return el(
      "figcaption",
      { class: "person" },
      rec.photo ? el("span", { class: "avatar", "aria-hidden": "true" }, el("img", { src: rec.photo, alt: "", loading: "lazy", decoding: "async" })) : null,
      el(
        "span",
        { class: "person__info" },
        el("b", { class: "person__name", text: rec.name || "Name" }),
        // role, plus the company in words when there's no logo to show it
        el("span", { class: "person__role", text: [rec.role || "Position", rec.company && !rec.logo && rec.company !== rec.role ? rec.company : null].filter(Boolean).join(", ") })
      ),
      // current company logo, at the right end of the row
      rec.logo
        ? el("span", { class: "person__logo", title: rec.company || null }, el("img", { src: rec.logo, alt: rec.company || "", loading: "lazy", decoding: "async" }))
        : null
  );
}

/* ---- Timeline accordion item ----------------------------------------------- */

export function timelineItem({ id, role, where, when, content, open = false, onToggle }) {
  const info = el(
    "span",
    {},
    el("span", { class: "tl__role", text: role }),
    el("span", { class: "tl__where" }, where, when ? [el("br"), when] : null)
  );

  // Nothing to expand: a plain row with the dot, no chevron, no button
  if (!content || (Array.isArray(content) && !content.length)) {
    return el(
      "li",
      { class: "tl__item tl__item--static" },
      el("span", { class: "tl__dot", "aria-hidden": "true" }),
      el("div", { class: "tl__head" }, info)
    );
  }

  const headId = nextId("tl-head");
  const panelId = nextId("tl-panel");
  const item = el("li", { class: `tl__item${open ? " is-open" : ""}` });
  const head = el(
    "button",
    {
      class: "tl__head",
      type: "button",
      id: headId,
      "aria-expanded": String(open),
      "aria-controls": panelId,
    },
    el(
      "span",
      {},
      el("span", { class: "tl__role", text: role }),
      el("span", { class: "tl__where" }, where, when ? [el("br"), when] : null)
    ),
    el("span", { class: "tl__chev", "aria-hidden": "true" }, iconEl("chevronDown"))
  );
  const panel = el(
    "div",
    { class: "tl__panel", id: panelId, role: "region", "aria-labelledby": headId },
    el("div", { class: "tl__inner" }, el("div", { class: "tl__content" }, content))
  );
  const setOpen = (next) => {
    item.classList.toggle("is-open", next);
    head.setAttribute("aria-expanded", String(next));
    panel.inert = !next;
  };
  panel.inert = !open;
  head.addEventListener("click", () => {
    const next = !item.classList.contains("is-open");
    setOpen(next);
    onToggle?.(id, next);
  });
  item.append(el("span", { class: "tl__dot", "aria-hidden": "true" }), head, panel);
  return item;
}

/* ---- Theme switch ---------------------------------------------------------- */

export function themeSwitch({ isDark, onChange }) {
  // Shows the mode you'd switch to: a moon in light mode, a sun in dark mode.
  const btn = el("button", { class: "theme-switch", type: "button", role: "switch", "aria-label": "Dark theme" });
  const render = (dark) => {
    btn.setAttribute("aria-checked", String(dark));
    btn.title = dark ? "Switch to light mode" : "Switch to dark mode";
    btn.replaceChildren(iconEl(dark ? "sun" : "moon"));
  };
  render(isDark);
  btn.addEventListener("click", (e) => {
    // A mouse click shouldn't leave the keyboard focus ring behind
    if (e.detail > 0) btn.blur();
    const next = btn.getAttribute("aria-checked") !== "true";
    render(next);
    onChange(next);
  });
  return { node: btn, render };
}

/* ---- Empty state -------------------------------------------------------------- */

export function emptyState(text) {
  return el("div", { class: "cell empty" }, sunflowerEl(), el("p", { text }));
}

/* ---- Toasts ------------------------------------------------------------------ */

export function toast(message, { iconName = "sparkle", timeout = 2600 } = {}) {
  const region = document.getElementById("toasts");
  if (!region) return;
  const node = el("div", { class: "toast" }, iconEl(iconName), el("span", { text: message }));
  region.append(node);
  while (region.children.length > 3) region.firstElementChild.remove();
  window.setTimeout(() => {
    node.classList.add("is-leaving");
    const done = () => node.remove();
    node.addEventListener("animationend", done, { once: true });
    window.setTimeout(done, 400);
  }, timeout);
}

/* ---- Dialog: sheet on mobile, modal at md+. Focus trapped, Esc closes. -------- */

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function openDialog({ title, content, trigger, className = "" }) {
  const returnTo = trigger || document.activeElement;
  const titleId = nextId("dlg-title");
  let closed = false;

  const dialog = el(
    "div",
    { class: `dialog ${className}`.trim(), role: "dialog", "aria-modal": "true", "aria-labelledby": titleId },
    el("div", { class: "dialog__grabber", "aria-hidden": "true" }),
    el(
      "div",
      { class: "dialog__head" },
      el("h2", { class: "dialog__title", id: titleId, text: title }),
      iconButton({ name: "close", label: "Close", onClick: () => close(), attrs: { class: "icon-btn icon-btn--filled dialog__close" } })
    ),
    content
  );
  const backdrop = el("div", { class: "dialog-backdrop" }, dialog);
  const background = document.querySelectorAll("[data-app-root]");

  function onKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const items = [...dialog.querySelectorAll(FOCUSABLE)];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener("keydown", onKey);
    backdrop.classList.add("is-leaving");
    background.forEach((n) => (n.inert = false));
    document.documentElement.classList.remove("is-locked");
    const remove = () => backdrop.remove();
    backdrop.addEventListener("animationend", (e) => e.target === backdrop && remove());
    window.setTimeout(remove, 320);
    if (returnTo && typeof returnTo.focus === "function") returnTo.focus({ preventScroll: true });
  }

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener("keydown", onKey);
  document.body.append(backdrop);
  background.forEach((n) => (n.inert = true));
  document.documentElement.classList.add("is-locked");
  const firstAction = content.querySelector?.(FOCUSABLE) || dialog.querySelector(FOCUSABLE);
  firstAction?.focus();
  return { close };
}

/* ---- Contact row ------------------------------------------------------------- */

export function contactRow({ iconName, label, sub, href, onClick, external }) {
  const kids = [
    el("span", { class: "contact-row__icon" }, iconEl(iconName)),
    el("span", { class: "contact-row__text" }, label ? el("span", { class: "contact-row__label", text: label }) : null, sub ? el("span", { class: "contact-row__sub", text: sub }) : null),
    el("span", { class: "contact-row__go", "aria-hidden": "true" }, iconEl(external ? "arrowUpRight" : "arrowRight")),
  ];
  const node = href
    ? el("a", { class: "contact-row", href, target: external ? "_blank" : null, rel: external ? "noopener" : null, onClick }, kids)
    : el("button", { class: "contact-row", type: "button", onClick }, kids);
  return el("li", {}, node);
}
