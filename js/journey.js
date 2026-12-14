// Interactive journey map (ITR case study, "One filing season, from both seats").
// Follows the Figma spec "Journey + storyboard · interaction spec":
// - Tabs switch persona.
// - Each dot is a hotspot: hover (desktop) or tap (mobile) opens its card
//   above the dot; one card is always open; Esc closes it.
// - Arrow keys move between moments. Card motion: fade + 8px rise, 200ms.
// Geometry is the design's own coordinate space (1110 × 440).

const W = 1110;

const PERSONAS = {
  ritika: {
    name: "Ritika’s season",
    badge: "Taxpayer",
    tone: "teal",
    line: { x: 40, w: 1040 },
    area: { src: "assets/itr/jr-ritika-area.svg", x: 114.29, y: 167, w: 891.43, h: 153.5 },
    curve: { src: "assets/itr/jr-ritika-curve.svg" },
    dot: "assets/itr/jr-ritika-dot.svg",
    ring: "assets/itr/jr-ritika-ring.svg",
    active: "assets/itr/jr-ritika-active.svg",
    peak: 5,
    open: 2, // shown open on load, so people see what hovering does
    moments: [
      { x: 114.29, y: 235, stage: "Trigger", feel: "Neutral", quote: "“Send my documents? Which ones?”", img: "ill-r1.jpg" },
      { x: 262.86, y: 196.75, stage: "Understanding the ask", feel: "Mostly confident", quote: "“Form 16, bank statements. Easy.”", img: "ill-r2.jpg" },
      { x: 411.43, y: 260.5, stage: "Gathering documents", feel: "Mildly irritated", quote: "“Four logins. One locked PDF.”", img: "ill-r3.jpg" },
      { x: 560, y: 277.5, stage: "Reviewing", feel: "Uncertain", quote: "“Is this everything? I think so.”", img: "ill-r4.jpg" },
      { x: 708.57, y: 218, stage: "Submitting", feel: "Relief, mild doubt", quote: "“Sent. Fingers crossed.”", img: "ill-r5.jpg" },
      { x: 857.14, y: 320, stage: "Waiting", feel: "Spike of anxiety", quote: "“Wrong statement? Not again.”", img: "ill-r6.jpg" },
      { x: 1005.71, y: 167, stage: "Closure", feel: "Relief", quote: "“Filed. Done till next July.”", img: "ill-r7.jpg" },
    ],
  },
  deepak: {
    name: "Deepak’s season",
    badge: "CA",
    tone: "indigo",
    line: { x: 40, w: 1030 },
    area: { src: "assets/itr/jr-deepak-area.svg", x: 113.57, y: 167, w: 882.86, h: 153.22 },
    curve: { src: "assets/itr/jr-deepak-curve.svg" },
    dot: "assets/itr/jr-deepak-dot.svg",
    ring: "assets/itr/jr-deepak-ring.svg",
    active: "assets/itr/jr-deepak-active.svg",
    peak: 2,
    moments: [
      { x: 113.57, y: 218, stage: "Season planning", feel: "Focused, braced", quote: "“Fifty clients. Done by 20 June.”", img: "ill-d1.jpg" },
      { x: 260.71, y: 256.25, stage: "Client outreach", feel: "Mild fatigue", quote: "“Same message, fifty times.”", img: "ill-d2.jpg" },
      { x: 407.86, y: 320, stage: "Tracking", feel: "Frustration peaks", quote: "“Did I already chase her?”", img: "ill-d3.jpg" },
      { x: 555, y: 277.5, stage: "Document review", feel: "Vigilant, tense", quote: "“Too blurry to read.”", img: "ill-d4.jpg" },
      { x: 702.14, y: 286, stage: "Correction loop", feel: "Resigned", quote: "“Calling her again.”", img: "ill-d5.jpg" },
      { x: 849.29, y: 235, stage: "Assisted mode", feel: "Practical", quote: "“I’ll collect them myself.”", img: "ill-d6.jpg" },
      { x: 996.43, y: 167, stage: "Close and export", feel: "Ahead of the crunch", quote: "“All received. Nothing pending.”", img: "ill-d7.jpg" },
    ],
  },
};

const pct = (v) => `${(v / W) * 100}%`;

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k === "style") Object.assign(node.style, v);
    else node.setAttribute(k, v === true ? "" : v);
  }
  kids.flat().forEach((c) => c != null && node.append(c));
  return node;
}

export function initJourney(root) {
  const stage = root.querySelector(".jr-stage");
  const tabs = [...root.querySelectorAll(".jr-tab")];
  const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
  let persona = "ritika";
  let open = -1;
  let dots = [];
  let card = null;
  let hideTimer = 0;

  function render() {
    const p = PERSONAS[persona];
    stage.dataset.tone = p.tone;
    stage.setAttribute("aria-labelledby", `jr-tab-${persona}`);

    const head = h(
      "div",
      { class: "jr-head" },
      h("p", { class: "jr-title" }, h("span", { text: p.name }), h("span", { class: "jr-badge", text: p.badge })),
      h("p", { class: "jr-sub", text: "Hover or tap a moment" })
    );

    const guides = [
      h("span", { class: "jr-line", style: { left: pct(p.line.x), width: pct(p.line.w), top: "150px" } }),
      h("span", { class: "jr-axis", text: "Calm", style: { left: pct(40), top: "132px" } }),
      h("span", { class: "jr-line", style: { left: pct(p.line.x), width: pct(p.line.w), top: "320px" } }),
      h("span", { class: "jr-axis", text: "Stressed", style: { left: pct(40), top: "302px" } }),
      h("span", { class: "jr-line", style: { left: pct(p.line.x), width: pct(p.line.w), top: "338px" } }),
    ];

    const a = p.area;
    const art = [
      h("img", { class: "jr-area", src: a.src, alt: "", style: { left: pct(a.x), top: `${a.y}px`, width: pct(a.w), height: `${a.h}px` } }),
      // curve svg carries its stroke: it is 0.17% / 0.98% bigger on each side
      h("img", {
        class: "jr-curve",
        src: p.curve.src,
        alt: "",
        style: { left: pct(a.x - a.w * 0.0017), top: `${a.y - a.h * 0.0098}px`, width: pct(a.w * 1.0034), height: `${a.h * 1.0196}px` },
      }),
    ];

    dots = p.moments.map((m, i) => {
      const n = String(i + 1).padStart(2, "0");
      const btn = h(
        "button",
        {
          class: "jr-dot",
          type: "button",
          "data-i": String(i),
          "aria-label": `${n} ${m.stage}. Feeling: ${m.feel}. ${m.quote}`,
          "aria-expanded": "false",
          tabindex: i === p.peak ? "0" : "-1",
          style: { left: pct(m.x), top: `${m.y}px` },
        },
        h("img", { class: "jr-dot__ring", src: p.ring, alt: "" }),
        h("img", { class: "jr-dot__base", src: p.dot, alt: "" }),
        h("img", { class: "jr-dot__on", src: p.active, alt: "" })
      );
      const feel = h("span", { class: "jr-feel", "aria-hidden": "true", text: m.feel, style: { left: pct(m.x), top: `${m.y + 14}px` } });
      const num = h("span", { class: "jr-num", "aria-hidden": "true", text: n, style: { left: pct(m.x) } });
      const name = h("span", { class: "jr-stagename", "aria-hidden": "true", text: m.stage, style: { left: pct(m.x) } });
      btn._parts = { feel, num, name };
      return btn;
    });

    card = h(
      "div",
      { class: "jr-card", "aria-hidden": "true" },
      h("div", { class: "jr-card__art" }, h("img", { alt: "" })),
      h("p", { class: "jr-card__quote" })
    );

    stage.replaceChildren(
      head,
      ...guides,
      ...art,
      ...dots.flatMap((d) => [d._parts.feel, d._parts.num, d._parts.name, d]),
      card
    );
    open = -1;
    // Default state: one moment is open (Ritika: gathering documents)
    show(p.open ?? p.peak, { focus: false, instant: true });
  }

  function mark(i) {
    dots.forEach((d, k) => {
      const on = k === i;
      d.classList.toggle("is-on", on);
      d.setAttribute("aria-expanded", String(on));
      d._parts.feel.classList.toggle("is-on", on);
      d._parts.name.classList.toggle("is-on", on);
      d.tabIndex = on ? 0 : -1;
    });
  }

  function place(i) {
    const m = PERSONAS[persona].moments[i];
    const cw = stage.clientWidth;
    const x = (m.x / W) * cw;
    const left = Math.min(Math.max(8, x - 100), cw - 208);
    // above the dot (as designed); if there is no room, sit just below it,
    // always inside the chart so nothing spills past its edges
    let top = m.y - 22 - 220;
    if (top < -40) top = Math.min(m.y + 22, 440 - 220 - 6);
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }

  // Narrow screens scroll the chart sideways: bring the open card into view
  // without moving the page itself
  function reveal(instant) {
    const box = stage.parentElement;
    if (!box || box.scrollWidth <= box.clientWidth + 1) return;
    const x = parseFloat(card.style.left);
    if (x >= box.scrollLeft + 8 && x + 200 <= box.scrollLeft + box.clientWidth - 8) return; // already in view
    const left = x + 100 - box.clientWidth / 2;
    const still = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left: Math.max(0, left), behavior: still ? "auto" : "smooth" });
  }

  function show(i, { focus = false, instant = false } = {}) {
    window.clearTimeout(hideTimer);
    const p = PERSONAS[persona];
    const m = p.moments[i];
    open = i;
    mark(i);
    const img = card.querySelector("img");
    img.src = `assets/itr/${m.img}`;
    card.querySelector(".jr-card__quote").textContent = m.quote;
    place(i);
    card.classList.toggle("is-instant", instant);
    card.classList.add("is-open");
    reveal(instant);
    if (focus) dots[i].focus({ preventScroll: true });
  }

  function hide() {
    open = -1;
    card.classList.remove("is-open");
    mark(-1);
    // keep the hardest moment reachable by Tab
    const p = PERSONAS[persona];
    dots[p.peak].tabIndex = 0;
  }

  // Hover (desktop): open on enter; leaving the stage closes after a beat
  stage.addEventListener("pointerover", (e) => {
    if (!hover.matches || e.pointerType !== "mouse") return;
    const d = e.target.closest(".jr-dot");
    if (d) show(Number(d.dataset.i));
  });

  // Tap / click opens a moment. One card always stays open, so it is clear the
  // dots can be explored (a tap elsewhere, or a scroll on a phone, used to
  // close it before anyone saw it). Esc still closes it.
  stage.addEventListener("click", (e) => {
    const d = e.target.closest(".jr-dot");
    if (!d) return;
    const i = Number(d.dataset.i);
    if (open !== i) show(i);
  });

  // Keyboard: arrows move between moments, Esc closes, Enter/Space opens
  stage.addEventListener("keydown", (e) => {
    const d = e.target.closest(".jr-dot");
    if (!d) return;
    const i = Number(d.dataset.i);
    const last = dots.length - 1;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(last, i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(0, i - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else if (e.key === "Escape") {
      e.preventDefault();
      hide();
      d.focus();
      return;
    }
    if (next != null) {
      e.preventDefault();
      show(next, { focus: true });
    }
  });

  // Tabs (roving focus, arrow keys between them)
  function select(name, focusTab = false) {
    if (name === persona) return;
    persona = name;
    tabs.forEach((t) => {
      const on = t.dataset.persona === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focusTab) t.focus();
    });
    stage.classList.add("is-switching");
    window.setTimeout(() => {
      render();
      stage.classList.remove("is-switching");
    }, 160);
  }

  tabs.forEach((t, k) => {
    t.addEventListener("click", () => select(t.dataset.persona));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const n = tabs[(k + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(n.dataset.persona, true);
    });
  });

  window.addEventListener("resize", () => {
    if (open === -1) return;
    place(open);
    reveal(true);
  });

  render();
}
