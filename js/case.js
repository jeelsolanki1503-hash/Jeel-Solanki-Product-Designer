// Case study page entry: shared shell (top bar, theme, music, cursor),
// the page-switch curtain, and the page's interactive parts.

import { el, openDialog } from "./components.js";
import { renderTopbar, renderTabbar, onBreakpoint, initHeaderPeek } from "./layout.js";
import { nav, contact } from "./data.js";
import { musicToggle } from "./music.js";
import { createThemeToggle } from "./theme.js";
import { initCursor } from "./cursor.js";
import { arrive, bindTransitions } from "./transition.js";
import { initJourney } from "./journey.js";

/* ---- Shell ------------------------------------------------------------------ */
const theme = createThemeToggle();
const bar = renderTopbar({ nav, themeNode: theme.node, musicNode: musicToggle(contact.music) });

// Phones get the same bottom bar as the homepage, so there is always a way out
const tabs = renderTabbar({ nav });
document.body.append(tabs);

// On a case page every nav link goes back to the homepage section,
// with the warm curtain on the way out
[...bar.querySelectorAll("a.nav-link"), ...tabs.querySelectorAll("a.tab")].forEach((a) => {
  const id = a.getAttribute("href").slice(1);
  a.setAttribute("href", id === "top" ? "index.html" : `index.html#${id}`);
  a.dataset.transition = a.getAttribute("aria-label") || a.textContent;
});
tabs.querySelector('[data-nav="work"]')?.setAttribute("aria-current", "true");
const brand = bar.querySelector("a.brand");
if (brand) {
  brand.setAttribute("href", "index.html");
  brand.setAttribute("aria-label", "Jeel Solanki, back to the homepage");
  brand.dataset.transition = "Jeel Solanki";
}
document.getElementById("topbar-slot").replaceWith(bar);
onBreakpoint();
initHeaderPeek();

// Touch screens have no hover: say what to do there instead
if (window.matchMedia("(hover: none)").matches) {
  document.querySelectorAll(".cs-hint").forEach((h) => (h.textContent = h.textContent.replace(/^Hover/, "Tap")));
}

/* ---- Page switch ------------------------------------------------------------ */
try {
  sessionStorage.removeItem("pt");
} catch (e) {
  /* ignore */
}
bindTransitions();
arrive();

/* ---- Interactive parts ------------------------------------------------------ */
document.querySelectorAll("[data-journey]").forEach(initJourney);

// Before/after pairs: tap to see both screens large, side by side
document.querySelectorAll("[data-pair]").forEach((pair) => {
  const btn = pair.querySelector(".cs-pair__tiles");
  const [before, after] = pair.querySelectorAll(".cs-tile img");
  const said = pair.querySelector(".cs-pair__said").textContent;
  const what = pair.querySelector(".cs-pair__what").textContent;
  const phone = pair.classList.contains("cs-pair--tp");
  btn.addEventListener("click", () => {
    const shot = (img, label) =>
      el("figure", {}, el("figcaption", { text: label }), el("img", { src: img.getAttribute("src"), alt: `${label}: ${said}` }));
    const content = el(
      "div",
      { class: `cs-compare${phone ? " cs-compare--phone" : ""}` },
      shot(before, "Before"),
      shot(after, "After"),
      el("p", { class: "cs-compare__what", text: what })
    );
    openDialog({ title: said, content, trigger: btn, className: "dialog--read dialog--compare" });
  });
});

// Final screens: tap one to see it large
document.querySelectorAll("[data-zoom]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const img = btn.querySelector("img");
    const caption = btn.parentElement.querySelector("p")?.textContent || "";
    const phone = "zoomPhone" in btn.dataset || (img.naturalWidth && img.naturalHeight > img.naturalWidth * 1.4);
    const content = el(
      "figure",
      { class: `cs-bigshot${phone ? " cs-bigshot--phone" : ""}` },
      el("img", { src: btn.dataset.zoom, alt: img.alt }),
      caption ? el("figcaption", { text: caption }) : null
    );
    openDialog({ title: img.alt, content, trigger: btn, className: `dialog--read${phone ? "" : " dialog--compare"}` });
  });
});

// The spark: a stacked deck of whole screenshots. Each shot is shown at a
// readable size inside a window; the deck (label, card, arrows) fits one
// screen. When a card comes to the top its chat scrolls slowly from top to
// bottom; touching or scrolling it hands control to the reader.
document.querySelectorAll("[data-deck]").forEach((deck) => {
  const stage = deck.querySelector(".cs-deck__stage");
  const cards = [...deck.querySelectorAll(".cs-deck__card")];
  const now = deck.querySelector(".cs-deck__now");
  const n = cards.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAD = 10; // card padding
  const ZOOM = 0.62; // chat text lands around 13 to 14px
  const MIN_ZOOM = 0.5; // wide emails on phones scroll sideways rather than shrink
  let top = 0;
  let sizes = [];
  let stageH = 0;

  const measure = () => {
    const W = stage.clientWidth;
    // header (~100) + section padding (72) + fan room (40) + label (28) + arrows (44)
    const H = Math.max(360, Math.min(700, window.innerHeight - 290));
    sizes = cards.map((c) => {
      const img = c.querySelector("img");
      const iw = Number(img.getAttribute("width"));
      const ih = Number(img.getAttribute("height"));
      // chats fit the card width; only the wide emails keep a floor and scroll sideways
      const fit = (W - PAD * 2 - 2) / iw;
      const k = Math.min(ZOOM, iw > 700 ? Math.max(MIN_ZOOM, fit) : fit);
      img.style.width = `${Math.round(iw * k)}px`;
      img.style.height = `${Math.round(ih * k)}px`;
      const w = Math.min(W, Math.max(260, Math.round(iw * k + PAD * 2 + 2))); // + 1px border each side
      c.querySelector(".cs-ev__view").classList.toggle("is-wide", Math.round(iw * k) > w - PAD * 2 - 2 + 1);
      // natural height at this width (caption wraps for real), capped to fit
      c.style.width = `${w}px`;
      c.style.height = "auto";
      const h = Math.min(H, c.querySelector(".cs-ev__card").offsetHeight);
      c.style.width = "";
      c.style.height = "";
      return { w, h, x: Math.round((W - w) / 2) };
    });
    stageH = Math.max(...sizes.map((s) => s.h));
  };

  // ---- slow pan through the top card's chat ----
  let pan = 0;
  let panTimer = 0;
  const stopPan = () => { cancelAnimationFrame(pan); clearTimeout(panTimer); pan = 0; };
  const markEnd = (view) => view.classList.toggle("is-end", view.scrollTop + view.clientHeight >= view.scrollHeight - 2);
  const startPan = (view) => {
    stopPan();
    view.scrollTop = 0;
    view.scrollLeft = 0;
    markEnd(view);
    if (reduce || view.scrollHeight - view.clientHeight < 8) return;
    panTimer = setTimeout(() => {
      let last = performance.now();
      let y = view.scrollTop; // keep the fraction; scrollTop rounds each frame down
      const step = (t) => {
        const dt = Math.min(64, t - last);
        last = t;
        y += dt * 0.045; // about 45px a second
        view.scrollTop = y;
        if (view.scrollTop + view.clientHeight >= view.scrollHeight - 1) { pan = 0; return; }
        pan = requestAnimationFrame(step);
      };
      pan = requestAnimationFrame(step);
    }, 1400);
  };
  cards.forEach((c) => {
    const view = c.querySelector(".cs-ev__view");
    view.addEventListener("scroll", () => markEnd(view), { passive: true });
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((ev) =>
      view.addEventListener(ev, stopPan, { passive: true })
    );
  });

  const render = (restartPan = true) => {
    const s = sizes[top];
    // side by side the deck keeps one height so the copy never jumps; stacked,
    // it follows the card so short shots don't leave a gap
    const sh = matchMedia("(min-width: 1024px)").matches ? stageH : s.h;
    stage.style.setProperty("--stage-h", `${sh}px`);
    stage.style.setProperty("--card-w", `${s.w}px`);
    stage.style.setProperty("--card-h", `${s.h}px`);
    stage.style.setProperty("--card-x", `${s.x}px`);
    stage.style.setProperty("--card-y", `${sh - s.h}px`); // sit on the arrows
    cards.forEach((c, i) => {
      const pos = (i - top + n) % n;
      c.dataset.pos = String(Math.min(pos, 3));
      const hidden = pos !== 0;
      c.toggleAttribute("inert", hidden);
      c.setAttribute("aria-hidden", hidden ? "true" : "false");
    });
    now.textContent = String(top + 1);
    if (restartPan && deck.classList.contains("is-in")) {
      // wait for the card to settle into place before panning
      setTimeout(() => startPan(cards[top].querySelector(".cs-ev__view")), 450);
    }
  };

  const go = (dir) => {
    stopPan();
    if (dir > 0) {
      const out = cards[top];
      top = (top + 1) % n;
      if (!reduce) {
        out.classList.add("is-out");
        setTimeout(() => out.classList.remove("is-out"), 520);
      }
    } else {
      top = (top - 1 + n) % n;
      const back = cards[top];
      if (!reduce) {
        back.style.transition = "none";
        back.classList.add("is-out");
        void back.offsetWidth; // commit the off-stage pose before animating in
        back.style.transition = "";
        requestAnimationFrame(() => back.classList.remove("is-out"));
      }
    }
    render();
  };

  deck.querySelectorAll(".cs-deck__btn").forEach((btn) =>
    btn.addEventListener("click", () => go(Number(btn.dataset.dir)))
  );
  stage.addEventListener("keydown", (e) => {
    if (e.target.closest(".cs-ev__view")) return; // arrow keys scroll the chat there
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  });

  // swipe sideways on the card to deal the next one (vertical drags scroll the chat)
  let x0 = null;
  let y0 = 0;
  stage.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; });
  stage.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.5) go(dx < 0 ? 1 : -1);
    x0 = null;
  });

  measure();
  render(false);
  // captions re-wrap when the web font lands; size the cards again then
  let raf = 0;
  const resize = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { measure(); render(false); }); };
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(resize);
    cards.forEach((c) => ro.observe(c.querySelector(".cs-ev__cap")));
  }
  document.fonts?.ready.then(resize);
  window.addEventListener("load", resize);
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });

  // entrance: the pile drops in when it scrolls into view, then the chat pans
  if (reduce || !("IntersectionObserver" in window)) {
    deck.classList.add("is-in", "is-ready");
  } else {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      io.disconnect();
      deck.classList.add("is-in");
      setTimeout(() => deck.classList.add("is-ready"), 1100);
      setTimeout(() => startPan(cards[top].querySelector(".cs-ev__view")), 900);
    }, { threshold: 0.35 });
    io.observe(stage);
  }
});
// Evidence viewer: pick a source to see its original. It steps through the
// sources on its own while in view, until the reader takes over.
document.querySelectorAll("[data-proof]").forEach((box) => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const panes = tabs.map((t) => box.querySelector(`#${t.getAttribute("aria-controls")}`));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0;
  let timer = 0;
  let manual = false;

  const show = (i, focus = false) => {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => {
      const on = k === cur;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      panes[k].hidden = !on;
    });
    if (focus) tabs[cur].focus();
    // keep the open chip in view on phones without moving the page
    const list = tabs[cur].closest(".cs-pf__list");
    if (list.scrollWidth > list.clientWidth) {
      list.scrollTo({ left: tabs[cur].parentElement.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
    }
  };
  const stop = () => { manual = true; clearInterval(timer); };

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { stop(); show(i); });
    t.addEventListener("keydown", (e) => {
      const next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (next) { e.preventDefault(); stop(); show(cur + next, true); }
    });
  });
  box.addEventListener("pointerenter", () => clearInterval(timer));
  box.addEventListener("pointerleave", () => { if (!manual) start(); });

  function start() {
    clearInterval(timer);
    if (reduce || manual) return;
    timer = setInterval(() => show(cur + 1), 5000);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? start() : clearInterval(timer)));
    }, { threshold: 0.4 }).observe(box);
  }
});

// Before/after carousel: one big card at a time; arrows, swipe or arrow keys
document.querySelectorAll("[data-ba]").forEach((box) => {
  const track = box.querySelector(".cs-ba__track");
  const slides = [...track.children];
  const nows = [...box.querySelectorAll(".cs-deck__now")];
  const now = { set textContent(v) { nows.forEach((n) => { n.textContent = v; }); } };
  let cur = 0;
  const show = (i) => {
    cur = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${-100 * cur}%)`;
    // desktop screens open scrolled to the change (the outlined area)
    slides[cur].querySelectorAll(".cs-ba--desk .cs-ba__frame, .cs-ba__frame").forEach((fr) => {
      if (!fr.closest(".cs-ba--desk") || fr.scrollHeight <= fr.clientHeight + 1) return;
      const hl = slides[cur].querySelector(".cs-ba__hl");
      const img = fr.querySelector("img");
      if (!hl || !img.offsetWidth) return;
      const cx = (parseFloat(hl.style.left) + parseFloat(hl.style.width) / 2) / 100;
      const cy = (parseFloat(hl.style.top) + parseFloat(hl.style.height) / 2) / 100;
      fr.scrollLeft = Math.max(0, img.offsetWidth * cx - fr.clientWidth / 2);
      fr.scrollTop = Math.max(0, img.offsetHeight * cy - fr.clientHeight / 2);
    });
    // the window takes the height of the slide on show
    const vp = box.querySelector(".cs-ba__viewport");
    vp.style.height = `${slides[cur].offsetHeight}px`;
    slides.forEach((s, k) => { s.toggleAttribute("inert", k !== cur); s.setAttribute("aria-hidden", k !== cur ? "true" : "false"); });
    now.textContent = String(cur + 1);
  };
  box.querySelectorAll(".cs-deck__btn").forEach((b) => b.addEventListener("click", () => show(cur + Number(b.dataset.dir))));
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(cur + 1);
    if (e.key === "ArrowLeft") show(cur - 1);
  });
  let x0 = null, y0 = 0;
  const vp = box.querySelector(".cs-ba__viewport");
  vp.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; });
  vp.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.5) show(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  show(0);
  // images arrive late (lazy) and the width changes on resize: keep the height right
  slides.forEach((s) => s.querySelectorAll("img").forEach((img) => img.addEventListener("load", () => show(cur))));
  let rz;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => show(cur), 120); });
  // load the next slide's images ahead of time
  slides.forEach((s) => s.querySelectorAll("img").forEach((img) => { img.loading = "eager"; }));
});

// Prototype videos: play muted while on screen, pause when scrolled away
document.querySelectorAll(".gw-proto video").forEach((v) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? v.play().catch(() => {}) : v.pause()));
  }, { threshold: 0.4 }).observe(v);
});

initCursor();
