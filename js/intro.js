// Banner entrance, played as the loading screen lifts away:
//   - the page rises softly into place from slightly below
//   - the greeting, the name and the body text reveal word by word, each
//     word sliding up out of its own mask with a gentle stagger
//   - the sunflower blooms in, the video card and reach-out row fade up with
//     the text, and the skills ticker settles in last
//
// Copy and layout never change: words are wrapped only for the animation and
// the original text nodes are put back afterwards (selection, copy and
// screen readers behave exactly as before). Reduced motion: no animation.
// A failsafe reveals everything, so nothing can stay hidden.

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Wrap every word of the text nodes under `root` in a mask + inner span.
    Returns the inner spans and a restore() that puts the original text back. */
export function splitWords(root) {
  const records = [];
  const glues = [];
  const words = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    // skip the spinning sunflower and screen-reader-only text
    acceptNode: (n) =>
      n.textContent.trim() && !n.parentElement.closest(".sun-btn, .sr-only") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  let prevEnd = ""; // last character of the previous text node
  let lastMask = null; // the most recent word box
  for (const node of nodes) {
    const text = node.textContent;
    // A word that runs on across a style boundary with no space ("am" in
    // amber, then ","). Every mask is its own box, and the browser may break
    // the line between two boxes, so the comma could drop to the next line
    // until the text is restored. So the run-on piece is bound to the word
    // before it in a small no-wrap group for the length of the animation,
    // drawn in its own normal style, and fades in as that word lands.
    const runsOn = lastMask && prevEnd && !/\s/.test(prevEnd) && !/^\s/.test(text);
    const own = runsOn ? getComputedStyle(node.parentElement) : null;
    prevEnd = text.slice(-1);
    const anchor = document.createTextNode(""); // keeps this text's place
    const inserted = [anchor];
    let first = true;
    for (const part of text.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        inserted.push(document.createTextNode(part));
        first = false;
        continue;
      }
      if (first && runsOn) {
        first = false;
        const tail = document.createElement("span");
        tail.className = "wp";
        tail.textContent = part;
        for (const p of ["color", "fontStyle", "fontWeight", "fontFamily", "letterSpacing"]) tail.style[p] = own[p];
        const glue = document.createElement("span");
        glue.className = "wglue";
        lastMask.before(glue);
        glue.append(lastMask, tail);
        glues.push({ glue, mask: lastMask });
        words.push(tail);
        continue;
      }
      first = false;
      const mask = document.createElement("span");
      mask.className = "wm";
      const inner = document.createElement("span");
      inner.className = "wi";
      inner.textContent = part;
      mask.append(inner);
      inserted.push(mask);
      words.push(inner);
      lastMask = mask;
    }
    node.replaceWith(...inserted);
    records.push({ original: node, inserted });
  }

  const restore = () => {
    // undo the no-wrap groups first (the word box goes back where it was)
    for (const { glue, mask } of glues) {
      if (!glue.parentNode) continue;
      glue.before(mask);
      glue.remove();
    }
    for (const { original, inserted } of records) {
      if (!inserted[0].parentNode) continue;
      inserted[0].before(original);
      inserted.forEach((n) => n.remove());
    }
  };
  return { words, restore };
}

export function prepareIntro(root) {
  const hero = root.querySelector(".hero");
  if (!hero || reduce()) return { play: () => {}, active: false };

  const groups = [
    { el: hero.querySelector(".hero__greet"), start: 0, step: 70 },
    { el: hero.querySelector(".hero__name"), start: 220, step: 95 },
    { el: hero.querySelector(".hero__copy"), start: 480, step: 9, cap: 760 },
  ].filter((g) => g.el);

  const splits = groups.map((g) => {
    const s = splitWords(g.el);
    s.words.forEach((w, i) => w.style.setProperty("--wd", `${g.start + Math.min(i * g.step, g.cap ?? Infinity)}ms`));
    return s;
  });

  hero.classList.add("enter-pending"); // only the banner rises: moving the whole page made the browser redraw a 10,000px layer
  hero.classList.add("intro-pending");

  let played = false;
  const settle = () => {
    hero.classList.remove("enter-pending", "enter-go");
    splits.forEach((s) => s.restore());
    hero.classList.remove("intro-pending", "intro-go");
  };
  const failsafe = window.setTimeout(() => {
    hero.classList.add("enter-go");
    hero.classList.add("intro-go");
    window.setTimeout(settle, 1800);
  }, 7000);

  function play() {
    if (played) return;
    played = true;
    window.clearTimeout(failsafe);
    // next frame, so the hidden start state is painted before it moves
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        hero.classList.add("enter-go");
        hero.classList.add("intro-go");
      })
    );
    // everything has landed by ~2.4s; put the original text back
    window.setTimeout(settle, 2600);
  }

  return { play, active: true };
}
