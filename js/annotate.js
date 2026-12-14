// Annotated screenshot (INAARA, decision 1).
// Notes sit beside the image; each one is joined to its numbered marker on
// the screenshot by a thin leader line. Markers and the clear "lane" each
// line travels along are given in % of the image (data-x, data-y, data-lane),
// so the lines stay on the marker at any size. A note with data-over leaves its
// marker upwards and travels above the screen's content. Below 1280px the notes simply
// list under the image and no lines are drawn.

const SVG = "http://www.w3.org/2000/svg";
const R = 25 / 1360; // marker radius as a share of the image width

function layout(fig) {
  const svg = fig.querySelector(".in-anno__lines");
  const img = fig.querySelector(".in-anno__img img");
  const cols = [...fig.querySelectorAll(".in-anno__notes")];
  svg.replaceChildren();
  cols.forEach((c) => (c.style.minHeight = ""));
  fig.querySelectorAll(".in-anno__notes li").forEach((li) => (li.style.top = ""));
  if (!window.matchMedia("(min-width: 1280px)").matches || !img.complete || !img.naturalWidth) return;

  const f = fig.getBoundingClientRect();
  const ir = img.getBoundingClientRect();
  const iw = ir.width, ih = ir.height, ix = ir.left - f.left, iy = ir.top - f.top;

  // 1. stack each column's notes in order, never overlapping; the column is
  //    as tall as it needs, and the screen is centred against it (CSS).
  const gap = 16;
  let tallest = ih;
  const stacks = cols.map((col) => {
    let y = 0;
    const pos = [...col.children].map((li) => {
      const p = { li, top: y };
      y += li.offsetHeight + gap;
      return p;
    });
    tallest = Math.max(tallest, y - gap);
    return pos;
  });
  cols.forEach((c) => (c.style.minHeight = `${tallest}px`));
  // the screen now sits centred: line each column's notes up with the lanes
  // as closely as the stacking allows
  const ir2 = img.getBoundingClientRect();
  stacks.forEach((pos, k) => {
    const colTop = cols[k].getBoundingClientRect().top;
    const span = pos.reduce((a, p) => a + p.li.offsetHeight, 0) + gap * (pos.length - 1);
    const lanes = pos.map((p) => ir2.top - colTop + (parseFloat(p.li.dataset.lane) / 100) * ir2.height);
    const mid = (lanes[0] + lanes[lanes.length - 1]) / 2;
    let start = Math.min(Math.max(0, mid - span / 2), tallest - span);
    pos.forEach((p) => { p.li.style.top = `${start}px`; start += p.li.offsetHeight + gap; });
  });
  const f2 = fig.getBoundingClientRect();
  svg.setAttribute("width", f2.width);
  svg.setAttribute("height", f2.height);
  svg.setAttribute("viewBox", `0 0 ${f2.width} ${f2.height}`);

  // 2. draw one leader line per note: marker -> its lane -> out of the image,
  //    down a vertical "rail" -> across to the note's pin. Rails are staggered
  //    (lower notes sit closer to the image) so no two lines ever cross.
  // measure again: the screen moved when the columns grew
  const ox = ir2.left - f2.left, oy = ir2.top - f2.top, ow = ir2.width, oh = ir2.height;
  // Rails: lines that climb to their note get nearer rails top-down, lines
  // that drop get nearer rails bottom-up. That keeps every line clear of the rest.
  cols.forEach((col) => {
    const items = [...col.children].map((li) => {
      const pr = li.querySelector(".in-pin").getBoundingClientRect();
      const py = pr.top - f2.top + pr.height / 2;
      const ly = oy + (parseFloat(li.dataset.lane) / 100) * oh;
      return { li, up: py < ly };
    });
    const ups = items.filter((it) => it.up);
    const downs = items.filter((it) => !it.up);
    ups.forEach((it, i) => (it.li._rail = i));
    downs.forEach((it, i) => (it.li._rail = downs.length - 1 - i));
  });
  fig.querySelectorAll(".in-anno__notes li").forEach((li) => {
    const right = li.parentElement.classList.contains("in-anno__notes--right");
    const mx = ox + (parseFloat(li.dataset.x) / 100) * ow;
    const my = oy + (parseFloat(li.dataset.y) / 100) * oh;
    const ly = oy + (parseFloat(li.dataset.lane) / 100) * oh;
    const r = R * ow;
    const pr = li.querySelector(".in-pin").getBoundingClientRect();
    const py = pr.top - f2.top + pr.height / 2;
    const s = right ? 1 : -1;
    const edge = right ? ox + ow : ox;
    const px = right ? pr.left - f2.left - 6 : pr.right - f2.left + 6;
    const x0 = mx + s * r;
    const rail = edge + s * (12 + li._rail * 6);
    const over = "over" in li.dataset;
    const start = over ? [mx, my - r] : [x0, my];
    const pts = [
      start,
      over ? [mx, ly] : [x0 + s * 6, ly],
      [rail, ly],
      [rail, py],
      [px, py],
    ];
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" "));
    svg.append(path);
    const dot = document.createElementNS(SVG, "circle");
    dot.setAttribute("cx", start[0].toFixed(1));
    dot.setAttribute("cy", start[1].toFixed(1));
    dot.setAttribute("r", "2.5");
    svg.append(dot);
  });
}

export function initAnnotations() {
  document.querySelectorAll("[data-anno]").forEach((fig) => {
    const img = fig.querySelector(".in-anno__img img");
    img.loading = "eager";
    const run = () => layout(fig);
    if (img.complete) run();
    img.addEventListener("load", run);
    new ResizeObserver(run).observe(fig.querySelector(".in-anno__img"));
    document.fonts?.ready.then(run);
  });
}

initAnnotations();
