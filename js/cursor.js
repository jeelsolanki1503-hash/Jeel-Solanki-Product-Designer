// Custom cursor: a small amber dot with a halo, easing after the pointer.
// Only on devices with a precise pointer that can hover.

import { el } from "./components.js";

export function initCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ring = el("div", { class: "cursor is-hidden", "aria-hidden": "true" }, el("div", { class: "cursor__ring" }));
  document.body.append(ring);
  document.documentElement.classList.add("has-cursor");

  const root = document.documentElement;
  const HOVER = 'a, button, [role="switch"], [role="tab"], .sun-btn, .snap, input, textarea, select, label';
  let tx = -100;
  let ty = -100;
  let x = tx;
  let y = ty;
  let running = false;

  const frame = () => {
    // Ring trails slightly behind; with reduced motion it sits right on the pointer
    const ease = reduceMotion.matches ? 1 : 0.35;
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    ring.style.transform = `translate(${x}px, ${y}px)`;
    if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) requestAnimationFrame(frame);
    else running = false;
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      ring.classList.remove("is-hidden");
      root.classList.toggle("cursor-hover", Boolean(e.target.closest?.(HOVER)));
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    },
    { passive: true }
  );
  window.addEventListener("pointerdown", () => root.classList.add("cursor-down"));
  window.addEventListener("pointerup", () => root.classList.remove("cursor-down"));
  document.addEventListener("mouseleave", () => {
    ring.classList.add("is-hidden");
  });
}
