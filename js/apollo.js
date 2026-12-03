/* ==========================================================================
   Apollo case study: connector lines from each red / green box on a screen
   to the card that explains it. Box positions live on each screenshot as
   data-boxes="x0,y0,x1,y1,card; ..." in the image's own pixels.
   In before/after columns (.ap-link--align) each card also moves down to sit
   level with its box, like the Figma file. Below the side-by-side layout the
   cards simply stack under the screen and no lines are drawn.
   ========================================================================== */
const NS = "http://www.w3.org/2000/svg";
const TONE = { red: "#e5604a", green: "#3e9a2b" };

const parseBoxes = (img) =>
  (img.dataset.boxes || "")
    .split(";")
    .filter(Boolean)
    .map((s) => {
      const [x0, y0, x1, y1, card] = s.split(",").map(Number);
      return { x0, y0, x1, y1, card };
    });

function svgEl(name, attrs) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}

function layout(wrap) {
  const list = wrap.querySelector(".ap-link__cards");
  const cards = [...list.children];
  const imgs = [...wrap.querySelectorAll("img[data-boxes]")];
  if (!imgs.length) return;
  let svg = wrap.querySelector(":scope > .ap-wires");
  if (!svg) {
    svg = svgEl("svg", { class: "ap-wires", "aria-hidden": "true" });
    wrap.prepend(svg);
  }
  svg.replaceChildren();
  list.classList.remove("is-placed");
  list.style.height = "";
  cards.forEach((c) => (c.style.top = ""));

  const W = () => wrap.getBoundingClientRect();
  const imgRight = Math.max(...imgs.map((i) => i.getBoundingClientRect().right));
  // stacked layout (phone width): cards sit under the screen, no lines
  if (list.getBoundingClientRect().left < imgRight - 1) return;

  const collect = () => {
    const w = W();
    const out = [];
    imgs.forEach((img) => {
      const r = img.getBoundingClientRect();
      const s = img.clientWidth / Number(img.getAttribute("width"));
      const ox = r.left - w.left + img.clientLeft;
      const oy = r.top - w.top + img.clientTop;
      parseBoxes(img).forEach((b) =>
        out.push({ card: b.card, x1: ox + b.x1 * s, y: oy + ((b.y0 + b.y1) / 2) * s, right: r.right - w.left })
      );
    });
    return out;
  };

  let boxes = collect();
  if (wrap.classList.contains("ap-link--align")) {
    list.classList.add("is-placed");
    const listTop = list.getBoundingClientRect().top - W().top;
    const gap = 10;
    let bottom = -gap;
    cards.forEach((card, i) => {
      const own = boxes.filter((b) => b.card === i + 1);
      const want = own.length ? Math.min(...own.map((b) => b.y)) - listTop - 26 : bottom + gap;
      const top = Math.max(want, bottom + gap, 0);
      card.style.top = `${top}px`;
      bottom = top + card.offsetHeight;
    });
    list.style.height = `${bottom}px`;
    boxes = collect();
  }

  const w = W();
  svg.setAttribute("width", w.width);
  svg.setAttribute("height", w.height);
  const color = TONE[wrap.dataset.tone] || TONE.red;
  const n = cards.length;
  boxes.forEach((b) => {
    const card = cards[b.card - 1];
    if (!card) return;
    const cr = card.getBoundingClientRect();
    const ex = cr.left - w.left;
    const ey = cr.top - w.top + (card.classList.contains("ap-card") ? 26 : 31);
    const lane = b.right + (ex - b.right) * (0.3 + (0.4 * (b.card - 1)) / Math.max(1, n - 1));
    const d = Math.abs(ey - b.y) < 1.5 ? `M${b.x1} ${b.y}H${ex}` : `M${b.x1} ${b.y}H${lane}V${ey}H${ex}`;
    svg.append(
      svgEl("path", { d, fill: "none", stroke: color, "stroke-width": 1.5, "stroke-linejoin": "round" }),
      svgEl("circle", { cx: b.x1, cy: b.y, r: 3, fill: color }),
      svgEl("circle", { cx: ex, cy: ey, r: 3, fill: color })
    );
  });
}

const wraps = [...document.querySelectorAll(".ap-link")];
let raf = 0;
const run = () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => wraps.forEach(layout));
};
run();
window.addEventListener("resize", run);
window.addEventListener("load", run);
document.fonts?.ready.then(run);
wraps.forEach((w) => w.querySelectorAll("img").forEach((img) => img.addEventListener("load", run, { once: true })));
