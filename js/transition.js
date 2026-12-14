// Page switch: a warm curtain rises with a soft curved edge, shows where
// you're going, then lifts away on the next page. Calm, about 0.7s each way.
// Reduced motion: navigate straight away, no curtain.

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ENTER_MS = 720;

function curtain() {
  let c = document.getElementById("curtain");
  if (!c) {
    c = document.createElement("div");
    c.className = "curtain";
    c.id = "curtain";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<div class="curtain__panel"><p class="curtain__label"><span class="curtain__dot"></span><span class="curtain__text"></span></p></div>';
    document.body.append(c);
  }
  return c;
}

/** Cover the page, then go to href. `label` names the destination. */
export function goTo(href, label = "") {
  try {
    sessionStorage.setItem("pt", "1");
    if (/index\.html/.test(href)) sessionStorage.setItem("pt-return", "1");
  } catch (e) {
    /* storage may be blocked: the switch still works */
  }
  if (reduce()) {
    window.location.href = href;
    return;
  }
  const c = curtain();
  c.querySelector(".curtain__text").textContent = label;
  c.classList.remove("is-lifting", "is-covering");
  void c.offsetWidth; // restart the animation
  c.classList.add("is-entering");
  window.setTimeout(() => {
    window.location.href = href;
  }, ENTER_MS);
}

/** On arrival: lift a covering curtain (case pages start covered). */
export function arrive() {
  const c = document.getElementById("curtain");
  if (!c) return;
  const lift = () => {
    if (reduce()) {
      c.remove();
      return;
    }
    c.classList.remove("is-entering");
    c.classList.add("is-covering", "is-lifting");
    window.setTimeout(() => c.classList.remove("is-covering", "is-lifting"), 900);
  };
  // Lift once everything has loaded, or after 2.5s at most: on a slow
  // connection the words are ready long before the last image is
  let done = false;
  const once = () => {
    if (done) return;
    done = true;
    lift();
  };
  if (document.readyState === "complete") window.setTimeout(once, 280);
  else {
    window.addEventListener("load", () => window.setTimeout(once, 280), { once: true });
    window.setTimeout(once, 2500);
  }
}

/** Coming back with the browser's Back button: never leave a curtain up. */
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  const c = document.getElementById("curtain");
  if (c) c.classList.remove("is-entering", "is-covering", "is-lifting");
});

/** Any link marked data-transition="Label" switches pages with the curtain. */
export function bindTransitions(root = document) {
  root.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-transition]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    goTo(a.getAttribute("href"), a.dataset.transition);
  });
}
