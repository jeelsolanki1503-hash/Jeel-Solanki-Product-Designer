// Soft parallax: depth through motion *inside* frames and in background
// layers. Nothing that holds content moves, so layout and copy never shift.
//
// Two kinds of layer:
//   "window" : an image or video drifts a few pixels inside its frame as the
//              frame crosses the screen (it lags behind, like a view through
//              a window). The frame gets --py; CSS moves the child with the
//              independent `translate` property, so hover zooms, the reveal
//              rise and spins keep working untouched.
//   "lift"   : banner layers rise a little as you scroll away from the top,
//              the text slightly faster than the video card. At rest (page
//              top) everything sits exactly where the layout puts it.
//
// Every value eases toward its target (frame-rate independent), so motion is
// always soft. Off entirely with reduced motion; gentler on phones.

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarse = window.matchMedia("(max-width: 767.98px)");

const windows = []; // { frame, range, scaleRoom, cur, target, visible }
const lifts = []; // { el, factor, max, cur, target }
let ticking = false;
let last = 0;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const amp = () => (coarse.matches ? 0.6 : 1);

/**
 * Image or video drifting inside its frame.
 * @param frame  the clipping frame (overflow hidden); --py is set on it
 * @param range  max drift in px on desktop
 * @param zoom   how much the child is scaled up (CSS), so its edges never show
 */
function addWindow(frame, range, zoom) {
  if (!frame) return;
  windows.push({ frame, range, zoom, cur: 0, target: 0, visible: false });
}

function addLift(el, factor, max) {
  if (!el) return;
  lifts.push({ el, factor, max, cur: 0, target: 0 });
}

function measure() {
  const vh = window.innerHeight;
  const a = amp();
  for (const w of windows) {
    if (!w.visible) continue;
    const r = w.frame.getBoundingClientRect();
    // -1 when the frame's centre is at the top of the screen, +1 at the bottom
    const p = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
    // never drift further than the zoom leaves room for
    const room = ((w.zoom - 1) / 2) * r.height * 0.9;
    const range = Math.min(w.range * a, room);
    w.target = -p * range; // lags behind the scroll: reads as depth
  }
  const y = window.scrollY;
  for (const l of lifts) {
    l.target = -clamp(y * l.factor * a, 0, l.max * a);
  }
}

function frame(now) {
  const dt = Math.min(64, now - (last || now));
  last = now;
  // ease toward the target: ~0.12 of the gap per 60fps frame
  const k = 1 - Math.pow(1 - 0.12, dt / 16.7 || 1);
  measure();
  let moving = false;
  for (const w of windows) {
    if (!w.visible) continue;
    // first time on screen: start at the resting point instead of easing in
    // from zero, so the picture doesn't slide while its card is rising in
    if (!w.seen) {
      w.seen = true;
      w.cur = w.target;
    }
    const d = w.target - w.cur;
    if (Math.abs(d) > 0.05) {
      w.cur += d * k;
      moving = true;
    } else w.cur = w.target;
    w.frame.style.setProperty("--py", `${w.cur.toFixed(2)}px`);
  }
  for (const l of lifts) {
    const d = l.target - l.cur;
    if (Math.abs(d) > 0.05) {
      l.cur += d * k;
      moving = true;
    } else l.cur = l.target;
    l.el.style.setProperty("--ly", `${l.cur.toFixed(2)}px`);
  }
  if (moving) requestAnimationFrame(frame);
  else {
    ticking = false;
    last = 0;
  }
}

function kick() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(frame);
}

export function initParallax(root = document) {
  if (reduce.matches) return;
  document.documentElement.classList.add("has-parallax");

  // Banner: text lifts a touch faster than the video card (two soft layers)
  addLift(root.querySelector(".hero__text"), 0.07, 42);
  addLift(root.querySelector(".hero__reach"), 0.07, 42);
  addLift(root.querySelector(".hero .video"), 0.035, 22);

  // Case-study thumbnails: the picture drifts inside its frame
  root.querySelectorAll(".case__media").forEach((m) => addWindow(m, 10, 1.06));
  // About portrait
  addWindow(root.querySelector(".about__photo .media"), 16, 1.06);
  // AI section: the sunflower watermark is a slower background layer
  addWindow(root.querySelector(".ai-strip"), 36, 1.6);
  // Closing scene: the golden-hour clip moves slower than the page
  addWindow(root.querySelector(".scene"), 26, 1.12);

  // only work on frames near the screen
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const w = windows.find((x) => x.frame === e.target);
          if (w) w.visible = e.isIntersecting;
        }
        kick();
      },
      { rootMargin: "15% 0px 15% 0px" }
    );
    windows.forEach((w) => io.observe(w.frame));
  } else windows.forEach((w) => (w.visible = true));

  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick, { passive: true });
  coarse.addEventListener?.("change", kick);
  // if the visitor turns on reduced motion mid-visit, settle everything to rest
  reduce.addEventListener?.("change", () => {
    if (!reduce.matches) return;
    document.documentElement.classList.remove("has-parallax");
    windows.forEach((w) => w.frame.style.removeProperty("--py"));
    lifts.forEach((l) => l.el.style.removeProperty("--ly"));
    window.removeEventListener("scroll", kick);
  });
  kick();
}
