// The home screen, built section by section. Each factory returns a DOM node.

import {
  el,
  nextId,
  iconEl,
  sunflowerEl,
  rich,
  svg,
  button,
  iconButton,
  chips,
  media,
  loadDeferred,
  sectionHead,
  caseCard,
  miniTile,
  quoteCard,
  timelineItem,
  emptyState,
  toast,
  openDialog,
  contactRow,
} from "./components.js";
import { store } from "./store.js";
import {
  contact,
  intro,
  marquee,
  work,
  recommendations,
  recommendationsTitle,
  about,
  experience,
  alongside,
  education,
  skills,
  cta,
  site,
} from "./data.js";

/* ==========================================================================
   Shared contact actions (hero, dialog and closing CTA all use these)
   ========================================================================== */

// Empty values mean "not added yet": links show a toast instead of a dead click.
// A local resume file is checked before linking; a link to another site
// (the Google Doc) can't be checked from the browser, so it is trusted.
const resumeIsExternal = /^https?:\/\//.test(contact.resume || "");
let resumeReady = resumeIsExternal;
export function checkResume() {
  if (!contact.resume || resumeIsExternal || !window.fetch) return;
  fetch(contact.resume, { method: "HEAD" })
    .then((r) => {
      resumeReady = r.ok;
    })
    .catch(() => {});
}
checkResume();

const soon = (what, iconName) => toast(`${what} coming soon. Check back shortly!`, { iconName });

const guard = (ready, what, iconName) => (e) => {
  if (!ready()) {
    e.preventDefault();
    soon(what, iconName);
  }
};

const onEmail = guard(() => Boolean(contact.email), "Email", "mail");
const onLinkedIn = guard(() => Boolean(contact.linkedin), "LinkedIn link", "linkedin");
const onResume = guard(() => resumeReady, "Resume", "resume");

const mailHref = contact.email ? `mailto:${contact.email}` : "#";
const linkedinHref = contact.linkedin || "#";
const resumeHref = contact.resume || "#";
const newTab = { target: "_blank", rel: "noopener" };

function contactRows() {
  return [
    // Kept clean: just the icon and one line of text each
    contactRow({ iconName: "mail", sub: contact.email || "Email", href: mailHref, onClick: onEmail }),
    contactRow({ iconName: "linkedin", sub: "LinkedIn", href: linkedinHref, onClick: onLinkedIn, external: true }),
    contactRow({ iconName: "resume", sub: "Resume", href: resumeHref, onClick: onResume, external: true }),
  ];
}

// Small outlined pill with an icon and text, for the banner's reach-out row
function reachPill({ iconName, label, href, onClick, attrs = {} }) {
  return el("a", { class: "reach-pill", href, onClick, ...attrs }, iconEl(iconName), el("span", { text: label }));
}

export function openConnect(trigger) {
  const list = el("ul", { class: "contact-list", role: "list" }, contactRows());
  openDialog({ title: "Let’s connect.", content: list, trigger });
}

// "How I make AI my partner": a long read, so it opens in a wider panel
function openPartner(p, trigger) {
  const content = el(
    "div",
    { class: "partner" },
    el("p", { class: "partner__intro" }, rich(p.intro)),
    el(
      "div",
      { class: "partner__groups" },
      p.groups.map((g) =>
        el(
          "section",
          { class: "partner__group" },
          el("h3", { class: "partner__label", text: g.label }),
          el("ul", { class: "partner__points", role: "list" }, g.points.map((pt) => el("li", {}, rich(pt))))
        )
      )
    ),
    p.closing.map((c) => el("section", { class: "partner__close" }, el("h3", { class: "partner__close-title", text: c.title }), el("p", {}, rich(c.text))))
  );
  openDialog({ title: p.title, content, trigger, className: "dialog--read" });
}

// Email pill in the banner: clicking copies the address and says so
function emailCopyPill() {
  const label = el("span", { text: contact.email });
  const icon = el("span", { class: "reach-pill__icon" }, iconEl("mail"));
  const pill = el(
    "button",
    { class: "reach-pill reach-pill--copy", type: "button", title: "Copy email address", "aria-label": `Copy email address ${contact.email}` },
    icon,
    label
  );
  let timer = 0;

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback for browsers without clipboard access
      const ta = el("textarea", { class: "sr-only", "aria-hidden": "true" });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      ta.remove();
      return ok;
    }
  };

  pill.addEventListener("click", async (e) => {
    if (e.detail > 0) pill.blur();
    if (!contact.email) return soon("Email", "mail");
    const ok = await copy(contact.email);
    if (!ok) {
      window.location.href = mailHref; // couldn't copy: open the mail app instead
      return;
    }
    pill.classList.add("is-copied");
    icon.replaceChildren(iconEl("check"));
    label.textContent = "Email copied!";
    toast(`${contact.email} copied to your clipboard`, { iconName: "check" });
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      pill.classList.remove("is-copied");
      icon.replaceChildren(iconEl("mail"));
      label.textContent = contact.email;
    }, 2200);
  });
  return pill;
}

function reachButtons() {
  return [
    reachPill({ iconName: "linkedin", label: "LinkedIn", href: linkedinHref, onClick: onLinkedIn, attrs: newTab }),
    reachPill({ iconName: "resume", label: "Resume", href: resumeHref, onClick: onResume, attrs: newTab }),
  ];
}

/* ==========================================================================
   1. Hero
   ========================================================================== */

function petalBurst(origin) {
  const r = origin.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < 9; i += 1) {
    const a = (Math.PI * 2 * i) / 9 + Math.random() * 0.4;
    const p = el("span", {
      class: "petal-fx",
      vars: {
        left: `${cx - 6}px`,
        top: `${cy - 9}px`,
        "--dx": `${Math.cos(a) * (50 + Math.random() * 40)}px`,
        "--dy": `${Math.sin(a) * 40 + 90 + Math.random() * 60}px`,
        "--rot": `${(Math.random() - 0.5) * 520}deg`,
      },
    });
    document.body.append(p);
    p.addEventListener("animationend", () => p.remove(), { once: true });
    window.setTimeout(() => p.remove(), 1800);
  }
}

function heroSection() {
  // The sunflower turns slowly (48s), quicker on hover (6s). Clicking it is a
  // pointer-only easter egg, so it stays out of the tab order.
  let pokes = 0;
  const sun = el("span", { class: "sun-btn", "aria-hidden": "true" }, sunflowerEl({ spin: true }));
  sun.addEventListener("click", () => {
    pokes += 1;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) petalBurst(sun);
    if (pokes === 3) toast("Hehe, that tickles.", { iconName: "sparkle" });
  });

  const text = el(
    "div",
    { class: "hero__text" },
    el("p", { class: "eyebrow hero__greet", text: intro.greet }),
    el(
      "h1",
      { class: "hero__name", id: "hi" },
      // Keep the flower glued to the last word so it wraps with it
      intro.name.slice(0, intro.name.lastIndexOf(" ") + 1),
      el("span", { class: "nowrap" }, intro.name.slice(intro.name.lastIndexOf(" ") + 1), sun)
    ),
    el("div", { class: "hero__copy" }, el("p", {}, rich(intro.text)))
  );

  // One banner frame: text and video card side by side, reach-out row below
  return el(
    "section",
    { class: "cell hero", id: "top", "data-section": "top", "aria-labelledby": "hi" },
    // Reach out sits in the text column so it follows the paragraph directly
    el(
      "div",
      { class: "hero__grid" },
      el(
        "div",
        {},
        text,
        // "Reach out to me at <email>", then LinkedIn and Resume below
        el(
          "div",
          { class: "hero__reach" },
          el("div", { class: "hero__reach-row" }, el("span", { class: "hero__reach-label", text: intro.reachLabel }), emailCopyPill(), reachButtons())
        )
      ),
      introVideo()
    ),
    marqueeStrip()
  );
}

/* Prototype preview in the AI section: no autoplay. The still frame shows
   with a play button; a click loads the clip and plays it in place, a second
   click pauses. No browser controls (no fullscreen, download or PiP). */
function protoPreview(p) {
  const poster = media({ src: p.thumb, alt: "", className: "proto__media" });
  const icon = el("span", { class: "proto__play" }, iconEl("play"));
  const box = el(
    "button",
    { class: "proto__thumb", type: "button", "aria-label": `Play the ${p.name} prototype preview` },
    poster,
    icon
  );
  let player = null;
  const setState = () => {
    const playing = player && !player.paused;
    icon.replaceChildren(iconEl(playing ? "pause" : "play"));
    box.setAttribute("aria-label", `${playing ? "Pause" : "Play"} the ${p.name} prototype preview`);
    box.classList.toggle("is-playing", !!playing);
  };
  box.addEventListener("click", () => {
    if (!player) {
      player = el("video", {
        class: "proto__video",
        src: p.video,
        poster: p.thumb,
        muted: true,
        playsinline: true,
        preload: "auto",
        disablepictureinpicture: true,
        disableremoteplayback: true,
        "aria-hidden": "true",
      });
      player.muted = true;
      player.addEventListener("contextmenu", (e) => e.preventDefault());
      ["play", "pause"].forEach((t) => player.addEventListener(t, setState));
      player.addEventListener("ended", () => { player.currentTime = 0; setState(); });
      poster.append(player);
      box.classList.add("has-video");
    }
    if (player.paused) player.play().catch(() => {});
    else player.pause();
  });
  return box;
}

function introVideo() {
  const { video } = intro;
  const wrap = el("div", { class: video.poster ? "video video--poster" : "video" });
  const poster = video.poster
    ? media({ src: video.poster, alt: "", className: "video__poster", eager: true })
    : el("div", { class: "video__poster media" });
  // With a poster, only the play button shows, in the bottom-left corner;
  // the whole card stays clickable
  const overlay = el(
    "button",
    { class: "video__overlay", type: "button", "aria-label": `Play intro video. ${video.caption}` },
    el("span", { class: "video__play" }, iconEl("play"))
  );
  const caption = video.poster ? null : el("small", { class: "video__chip", "aria-hidden": "true", text: video.caption });

  overlay.addEventListener("click", () => {
    // No native controls: the browser's own bar brings fullscreen, download
    // and picture-in-picture (Safari ignores controlsList). Instead, one
    // play/pause button in the same corner and a thin progress line.
    const player = el("video", {
      src: video.src,
      playsinline: true,
      "webkit-playsinline": true,
      preload: "auto",
      poster: video.poster || null,
      disablepictureinpicture: true,
      disableremoteplayback: true,
      controlslist: "nodownload nofullscreen noremoteplayback noplaybackrate",
      "aria-label": "Intro video",
    });
    player.disablePictureInPicture = true;
    player.addEventListener("contextmenu", (e) => e.preventDefault());
    player.addEventListener("dblclick", (e) => e.preventDefault());

    const toggleIcon = el("span", { class: "video__play" }, iconEl("pause"));
    const toggle = el("button", { class: "video__toggle", type: "button", "aria-label": "Pause intro video" }, toggleIcon);
    const fill = el("span", { class: "video__fill" });
    const track = el("span", { class: "video__track", "aria-hidden": "true" }, fill);
    const setState = () => {
      const paused = player.paused;
      toggleIcon.replaceChildren(iconEl(paused ? "play" : "pause"));
      toggle.setAttribute("aria-label", `${paused ? "Play" : "Pause"} intro video`);
      wrap.classList.toggle("is-paused", paused);
    };
    const flip = () => (player.paused ? player.play().catch(() => {}) : player.pause());
    toggle.addEventListener("click", flip);
    player.addEventListener("click", flip);
    player.addEventListener("play", setState);
    player.addEventListener("pause", setState);
    player.addEventListener("ended", () => { player.currentTime = 0; setState(); });
    player.addEventListener("timeupdate", () => {
      fill.style.transform = `scaleX(${player.duration ? player.currentTime / player.duration : 0})`;
    });

    // The error event and the rejected play() both report a missing file;
    // only react to the first, so the note shows once
    let failed = false;
    const fail = () => {
      if (failed) return;
      failed = true;
      player.remove(); toggle.remove(); track.remove();
      wrap.classList.remove("is-playing");
      overlay.focus();
      toast("Intro video coming soon. Check back shortly!", { iconName: "play" });
    };
    player.addEventListener("error", fail, { once: true });
    wrap.append(player, track, toggle);
    wrap.classList.add("is-playing");
    player.play().then(() => toggle.focus({ preventScroll: true })).catch((err) => {
      if (err && err.name === "NotAllowedError") { setState(); toggle.focus({ preventScroll: true }); }
      else if (player.error || err?.name === "NotSupportedError") fail();
    });
  });

  wrap.append(...[poster, overlay, caption].filter(Boolean));
  return wrap;
}

/* ==========================================================================
   What I do: marquee
   ========================================================================== */

// Lives inside the hero banner, under the reach-out row
function marqueeStrip() {
  const words = [...marquee, ...marquee];
  const group = (hidden) =>
    el(
      "ul",
      { class: "marquee__group", role: "list", "aria-hidden": hidden ? "true" : null },
      words.map((word) => el("li", { class: "marquee__item", text: word }))
    );
  const root = el("div", { class: "marquee hero__marquee", role: "group", "aria-label": "What I do" });
  const viewport = el("div", { class: "marquee__viewport" }, el("div", { class: "marquee__track" }, group(false), group(true)));
  const toggle = iconButton({
    name: "pause",
    label: "Pause scrolling text",
    onClick: () => {
      const paused = root.classList.toggle("is-paused");
      toggle.replaceChildren(iconEl(paused ? "play" : "pause"));
      toggle.setAttribute("aria-label", paused ? "Play scrolling text" : "Pause scrolling text");
      toggle.title = toggle.getAttribute("aria-label");
    },
    attrs: { class: "icon-btn marquee__toggle" },
  });
  root.append(viewport, toggle);
  return root;
}

/* ==========================================================================
   2. Work
   ========================================================================== */

function workSection() {
  // Header bar on top, big cards two to a row (per the sketch); the
  // "Other case studies" box takes the slot beside the last big card
  const more = el(
    "article",
    { class: "cell more md-6", "aria-labelledby": "other-work-h" },
    el("div", { class: "more__head" }, el("h3", { id: "other-work-h", text: work.moreTitle })),
    el("ul", { class: "more__grid", role: "list" }, work.more.map(miniTile))
  );

  // "What I do with AI": heading, stance and the write-up link on top, then
  // the three prototypes as open cards (looping preview, copy, links)
  const ai = work.ai;
  const aiBlock = el(
    "article",
    { class: "cell ai-strip md-12", id: "ai", "data-section": "ai", "aria-labelledby": "ai-work-h" },
    // Highlight: amber sparkle badge + a faint spinning sunflower watermark
    sunflowerEl({ spin: true, className: "ai-strip__sun" }),
    // 1. Stance, with the full write-up one click away
    el(
      "div",
      { class: "ai-strip__head" },
      // icon beside the title; the stance and the write-up link sit next to
      // them on wide screens, below them on phones
      el(
        "div",
        { class: "ai-strip__lockup" },
        el("span", { class: "ai-strip__badge", "aria-hidden": "true" }, iconEl("sparkle")),
        el("h3", { class: "ai-strip__title", id: "ai-work-h", text: ai.title })
      ),
      el(
        "div",
        { class: "ai-strip__intro" },
        el("p", { class: "ai-stance" }, rich(ai.stance)),
        el(
          "button",
          { class: "ai-item__more", type: "button", onClick: (e) => openPartner(ai.partner, e.currentTarget) },
          el("span", { text: ai.partner.title }),
          iconEl("arrowRight")
        )
      )
    ),
    // 2. Proof: what I've built with it, with live links
    el(
      "div",
      { class: "ai-block ai-built" },
      el("h4", { class: "ai-block__title", text: ai.builtTitle }),
      el(
        "ul",
        { class: "protos", role: "list" },
        ai.built.map((p) =>
          el(
            "li",
            { class: "proto" },
            // Preview: still frame with a play button; plays on click
            p.video ? protoPreview(p) : null,
            el("span", { class: "proto__tag" }, iconEl("sparkle"), el("span", { text: p.tag })),
            el("h5", { class: "proto__name", text: p.name }),
            // Body text, with the case study as a quiet secondary link after it
            el(
              "div",
              { class: "proto__body" },
              el("p", { class: "proto__note", text: p.note }),
              p.caseId
                ? el(
                    "a",
                    { class: "proto__case", href: `#/work/${p.caseId}`, "data-case": p.caseId, "aria-label": `View the ${p.name} case study` },
                    el("span", { text: "View case study" }),
                    iconEl("arrowRight")
                  )
                : null
            ),
            p.links.length
              ? el(
                  "div",
                  { class: "proto__links" },
                  p.links.map((l) =>
                    el(
                      "a",
                      { class: "proto__link", href: l.href, target: "_blank", rel: "noopener", "aria-label": `${p.name}: ${l.label} (opens in a new tab)` },
                      el("span", { text: l.label }),
                      iconEl("arrowUpRight")
                    )
                  )
                )
              : null
          )
        )
      )
    )
  );

  return el(
    "section",
    { class: "bento", id: "work", "data-section": "work", "aria-labelledby": "work-title" },
    sectionHead({ title: work.title, id: "work-title", bare: true }),
    el(
      "div",
      { class: "grid" },
      // ITR + Groww, then INAARA + Other projects, then the AI strip
      work.featured.map((item) => caseCard(item, { className: "md-6" })),
      work.more.length ? more : null,
      aiBlock
    )
  );
}

/* ==========================================================================
   3. Recommendations
   ========================================================================== */

function recommendationsSection() {
  const rail = el("div", { class: "rail", tabindex: "0", role: "region", "aria-label": "Recommendations in their words, scroll sideways" }, recommendations.map(quoteCard));

  const scrollBy = (dir) => {
    const card = rail.firstElementChild;
    const step = card ? card.getBoundingClientRect().width : rail.clientWidth * 0.8;
    rail.scrollBy({ left: dir * step, behavior: "smooth" });
  };
  const prev = iconButton({ name: "arrowLeft", label: "Previous recommendation", filled: true, onClick: () => scrollBy(-1) });
  const next = iconButton({ name: "arrowRight", label: "Next recommendation", filled: true, onClick: () => scrollBy(1) });
  const sync = () => {
    const max = rail.scrollWidth - rail.clientWidth - 2;
    prev.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= max;
  };
  rail.addEventListener(
    "scroll",
    () => {
      // the row only ever moves sideways: keyboard focus or scroll-into-view
      // could otherwise nudge every card up a few pixels together
      if (rail.scrollTop) rail.scrollTop = 0;
      requestAnimationFrame(sync);
    },
    { passive: true }
  );
  window.addEventListener("resize", sync, { passive: true });
  requestAnimationFrame(sync);

  return el(
    "section",
    { class: "bento", id: "kind-words", "aria-labelledby": "words-title" },
    sectionHead({ title: recommendationsTitle, id: "words-title", actions: [prev, next], bare: true }),
    recommendations.length ? rail : emptyState("Kind words are on their way.")
  );
}

/* ==========================================================================
   4. About
   ========================================================================== */

function aboutSection() {
  // Five beats as an expanding list. The beat in focus opens (big title, full
  // text); the rest fold to slim titled rows. On wide screens the section
  // holds in place while you scroll, each scroll step opening the next beat,
  // so the whole story plays out in one view. Rows are also buttons, so a
  // click, tap or keyboard press opens any beat directly.
  const n = about.blocks.length;
  const beats = about.blocks.map((b, i) => {
    const bodyId = nextId("beat");
    const head = el(
      "button",
      { class: "beat__head", type: "button", "aria-expanded": "false", "aria-controls": bodyId },
      el("span", { class: "beat__title", text: b.label }),
      // counter with a small arrow beside it; the arrow turns up when open
      el(
        "span",
        { class: "beat__meta", "aria-hidden": "true" },
        el("span", { class: "beat__num", text: `${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}` }),
        el("span", { class: "beat__chev" }, iconEl("chevronDown"))
      )
    );
    const body = el(
      "div",
      { class: "beat__body", id: bodyId, role: "region", "aria-label": b.label },
      el(
        "div",
        { class: "beat__inner" },
        el("p", { class: "beat__text" }, rich(b.text))
      )
    );
    return el("li", { class: "beat", "data-beat": String(i) }, head, body);
  });
  const list = el("ol", { class: "beats", role: "list" }, beats);

  const text = el(
    "div",
    { class: "cell about__text md-7 lg-7" },
    el("p", { class: "about__lead" }, rich(about.lead)),
    list,
    el("p", { class: "about__closing" }, rich(about.closing))
  );
  const portrait = el(
    "div",
    { class: "about__photo md-5 lg-5" },
    media({ src: about.photo.src, alt: about.photo.alt, iconName: "about" })
  );
  const stage = el("div", { class: "about-stage", vars: { "--beats": String(n) } }, el("div", { class: "grid about__grid about-stage__inner" }, text, portrait));

  // ---- which beat is open ----------------------------------------------------
  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    beats.forEach((li, k) => {
      const on = k === i;
      li.classList.toggle("is-active", on);
      li.querySelector(".beat__head").setAttribute("aria-expanded", String(on));
    });
  };
  setActive(0);

  // Wide screens: the stage is tall and its inner view sticks; scroll
  // progress through it picks the beat. Narrow screens: tap to open.
  const pinned = window.matchMedia("(min-width: 1024px) and (min-height: 760px)");

  // Each beat opens to the height of its own text (--beat-h per row), and the
  // fold and the open run on the same curve, so the change glides rather
  // than jumps. In the pinned view the longest beat is checked against the
  // space available; if it would push rows out of sight, every beat is
  // capped and its text scrolls inside it, so all five rows stay visible.
  const fit = () => {
    list.classList.add("is-measuring");
    list.classList.remove("is-tight");
    list.style.minHeight = "";
    // offsetHeight ignores the text's rise-in transform, so it is the true height
    const heights = beats.map((li) => li.querySelector(".beat__inner").offsetHeight);
    beats.forEach((li, k) => li.style.setProperty("--beat-h", `${heights[k]}px`));
    // Hold the list at the height it has with the longest beat open, so the
    // text box and the photo stay the same size whichever beat is open.
    const reserve = () => {
      const open = beats[Math.max(0, active)].querySelector(".beat__body").offsetHeight;
      const longest = Math.max(...beats.map((li) => parseFloat(li.style.getPropertyValue("--beat-h")) || 0));
      list.style.minHeight = `${Math.ceil(list.getBoundingClientRect().height - open + longest) + 1}px`;
    };
    if (pinned.matches) {
      const tallest = Math.max(...heights);
      const current = heights[Math.max(0, active)];
      // space the content uses now (can be less than the box), then add what
      // the longest beat would need on top of the one that is open
      const box = text.getBoundingClientRect();
      const used = text.lastElementChild.getBoundingClientRect().bottom - box.top + parseFloat(getComputedStyle(text).paddingBottom);
      const over = used - box.height + (tallest - current);
      if (over > 0) {
        const cap = Math.max(96, tallest - over - 4);
        beats.forEach((li, k) => li.style.setProperty("--beat-h", `${Math.min(heights[k], cap)}px`));
        list.classList.add("is-tight");
      }
    }
    reserve();
    void list.offsetHeight; // apply without animating, then restore transitions
    list.classList.remove("is-measuring");
  };
  let fitQueued = false;
  const queueFit = () => {
    if (fitQueued) return;
    fitQueued = true;
    requestAnimationFrame(() => {
      fitQueued = false;
      fit();
    });
  };
  window.addEventListener("resize", queueFit, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueFit);
  // re-measure whenever a beat's text reflows (fonts landing, width changes)
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(queueFit);
    beats.forEach((li) => ro.observe(li.querySelector(".beat__inner")));
  }
  // Measure once the section is in the page
  requestAnimationFrame(() => requestAnimationFrame(fit));
  let queued = false;
  const update = () => {
    queued = false;
    if (pinned.matches) {
      const r = stage.getBoundingClientRect();
      const innerEl = stage.firstElementChild;
      const stick = parseFloat(getComputedStyle(innerEl).top) || 0; // it pins this far below the top
      const travel = r.height - innerEl.getBoundingClientRect().height;
      const p = travel > 0 ? Math.min(1, Math.max(0, (stick - r.top) / travel)) : 0;
      setActive(Math.min(n - 1, Math.floor(p * n)));
    }
    // Narrow screens: tap a row to open it. Opening by scroll position there
    // would shift the rows below mid-scroll and make the page jump.
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });

  // Clicking a row opens it; in pinned mode, scroll to that beat's spot so
  // scrolling on from there continues naturally.
  beats.forEach((li, k) =>
    li.querySelector(".beat__head").addEventListener("click", () => {
      if (pinned.matches) {
        const r = stage.getBoundingClientRect();
        const innerEl = stage.firstElementChild;
        const stick = parseFloat(getComputedStyle(innerEl).top) || 0;
        const travel = r.height - innerEl.getBoundingClientRect().height;
        const y = window.scrollY + r.top - stick + travel * ((k + 0.5) / n);
        window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
      setActive(k);
    })
  );


  // Two rows that drift slowly in opposite directions. Each row's photos
  // are repeated once (hidden from screen readers) so the loop is seamless.
  // --ar carries each photo's real shape, so landscape stays landscape.
  const snap = (g, hidden) =>
    el(
      "li",
      { class: "snap", vars: { "--ar": (g.w / g.h).toFixed(4) } },
      // deferred: requested only as the gallery approaches (see below), then
      // all at once, so photos sliding in from the side are already there
      media({ src: g.src, alt: hidden ? "" : g.alt, className: "snap__media", deferred: true })
    );
  const half = Math.ceil(about.gallery.length / 2);
  const reel = (photos, dir) =>
    el(
      "div",
      { class: `reel reel--${dir}` },
      el(
        "div",
        { class: "reel__track" },
        el("ul", { class: "reel__group", role: "list" }, photos.map((g) => snap(g, false))),
        el("ul", { class: "reel__group", role: "list", "aria-hidden": "true" }, photos.map((g) => snap(g, true)))
      )
    );

  const reels = el(
    "div",
    { class: "gallery__reels", role: "region", "aria-label": about.galleryLabel },
    reel(about.gallery.slice(0, half), "left"),
    reel(about.gallery.slice(half), "right")
  );

  const pause = iconButton({
    name: "pause",
    label: "Pause moving photos",
    filled: true,
    onClick: () => {
      const paused = reels.classList.toggle("is-paused");
      pause.replaceChildren(iconEl(paused ? "play" : "pause"));
      pause.setAttribute("aria-label", paused ? "Play moving photos" : "Pause moving photos");
      pause.title = pause.getAttribute("aria-label");
    },
  });

  const gallery = el(
    "div",
    { class: "cell gallery" },
    el("div", { class: "gallery__head" }, el("h3", { class: "gallery__title display" }, rich(about.galleryTitle)), pause),
    reels
  );

  // Load the photos when the gallery is about a screen and a half away, all
  // together, so they are ready by the time it scrolls in (and none of the
  // ~5 MB competes with the opening on a first visit)
  if ("IntersectionObserver" in window) {
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        loadDeferred(reels);
      },
      { rootMargin: "150% 0px 150% 0px" }
    );
    near.observe(gallery);
  } else loadDeferred(reels);

  return el(
    "section",
    { class: "bento", id: "about", "data-section": "about", "aria-labelledby": "about-title" },
    sectionHead({ title: "A designer who started with bricks", id: "about-title", bare: true }),
    stage,
    gallery
  );
}

/* ==========================================================================
   5. Experience + Education
   ========================================================================== */

function roleContent(job) {
  const parts = [];
  if (job.points?.length) parts.push(el("ul", { class: "ticks", role: "list" }, job.points.map((p) => el("li", {}, rich(p)))));
  if (job.clients) parts.push(el("p", { class: "exp__clients" }, el("em", { text: job.clientsLabel }), " ", job.clients));
  return parts;
}

function experienceSection() {
  // Mentoring comes first as a plain row, then the roles.
  // The latest role opens by default; the rest start closed and open on tap
  const mentor = timelineItem({ id: "mentor", role: alongside.role, where: rich(alongside.text) });
  mentor.classList.add("exp__mentor");
  const list = el(
    "ol",
    { class: "tl", role: "list" },
    mentor,
    experience.map((job, i) =>
      timelineItem({
        id: job.id,
        role: job.role,
        where: job.where,
        when: job.when,
        open: i === 0,
        content: roleContent(job),
      })
    )
  );

  const resume = button({ label: "Resume", variant: "ghost", iconName: "resume", href: resumeHref, onClick: onResume, attrs: newTab });

  return el(
    "section",
    { class: "bento", id: "experience", "data-section": "experience", "aria-labelledby": "exp-title" },
    sectionHead({ title: "Places that helped me grow", id: "exp-title", actions: [resume], bare: true }),
    el("div", { class: "cell exp" }, list)
  );
}

function educationSection() {
  // All three in one card, so they read together in a single view:
  // PDL, B.Arch and HSC side by side, then PDL's case studies underneath.
  const id = (e) =>
    el(
      "div",
      { class: "edu__id" },
      el("span", { class: "edu__mono", "aria-hidden": "true", text: e.mono }),
      el(
        "div",
        {},
        el("h3", { class: "edu__title", text: e.title }),
        e.sub ? el("p", { class: "meta edu__sub", text: e.sub }) : null,
        e.meta ? el("p", { class: "meta", text: e.meta }) : null
      )
    );
  const work = education.filter((e) => e.points?.length).map((e) =>
    el(
      "div",
      { class: "edu__work" },
      e.intro ? el("p", { class: "label", text: `${e.mono} · ${e.intro}` }) : null,
      el("ul", { class: "ticks edu__list", role: "list" }, e.points.map((p) => el("li", {}, rich(p))))
    )
  );
  return el(
    "section",
    { class: "bento", id: "education", "data-section": "education", "aria-labelledby": "edu-title" },
    sectionHead({ title: "Places where I learned", id: "edu-title", bare: true }),
    el(
      "div",
      { class: "grid" },
      el("article", { class: "cell edu edu--all md-12" }, el("div", { class: "edu__row" }, education.map(id)), work)
    )
  );
}

/* ==========================================================================
   6. Skills and tools
   ========================================================================== */

function skillBlock(block, className) {
  return el(
    "article",
    { class: `cell skills ${className}` },
    el("h3", { class: "skills__title", text: block.label }),
    el(
      "ul",
      { class: "skills__rows", role: "list" },
      block.groups.map((g) => el("li", { class: "skill-row" }, el("b", { text: g.name }), el("span", { text: g.items.join(" · ") })))
    )
  );
}

function skillsSection() {
  return el(
    "section",
    { class: "bento", id: "skills", "data-section": "skills", "aria-labelledby": "skills-title" },
    sectionHead({ title: skills.title, id: "skills-title", bare: true }),
    el("div", { class: "grid" }, skillBlock(skills.core, "lg-6"), skillBlock(skills.tools, "lg-6"))
  );
}

/* ==========================================================================
   Footer: a sunflower field at golden hour, on video. The clip is levelled
   (its horizon leans ~0.9 degrees), warmed into the site's amber palette and
   faded into a soft paper sky at the top, where the heading sits on the
   left and the three ways to get in touch stack on the right.
   ========================================================================== */
const FIELD_VIDEO = "assets/footer-field.mp4";
const VIDEO_TILT = 0.9; // degrees clockwise to bring the horizon level
function videoScene() {
  const box = el("div", { class: "scene" });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const video = el("video", {
    class: "scene__video",
    muted: true,
    loop: true,
    playsinline: true,
    preload: "none",
    "aria-hidden": "true",
    disablepictureinpicture: true,
  });
  video.muted = true; // must be a property for autoplay to be allowed
  video.style.setProperty("--tilt", `${VIDEO_TILT}deg`);
  const tint = el("div", { class: "scene__tint", "aria-hidden": "true" });
  const scrim = el("div", { class: "scene__scrim", "aria-hidden": "true" });
  // Line one: the question. Line two: "Let's connect." with the three ways
  // to get in touch running right after it (per the sketch). The heading
  // still reads as one sentence to screen readers.
  const content = el(
    "div",
    { class: "scene__content" },
    el("h2", { class: "cta__title", id: "cta-title" }, cta.title[0], el("span", { class: "sr-only", text: ` ${cta.title[1]}` })),
    el(
      "div",
      { class: "cta__row" },
      el("p", { class: "cta__title cta__connect accent", "aria-hidden": "true", text: cta.title[1] }),
      el("ul", { class: "contact-list cta__list", role: "list", "aria-label": "Ways to get in touch" }, contactRows())
    )
  );
  box.append(video, tint, scrim, content);

  // Load and play only when the footer is near; pause when it scrolls away
  new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      if (visible) {
        if (!video.src) {
          video.src = FIELD_VIDEO;
          video.preload = "auto";
        }
        if (!reduce.matches) video.play().catch(() => {});
      } else video.pause();
    },
    { rootMargin: "200px" }
  ).observe(box);

  return box;
}
function footer() {
  const top = button({
    label: "Back to top",
    variant: "quiet",
    iconAfter: "arrowUp",
    onClick: () => {
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      document.querySelector(".brand")?.focus({ preventScroll: true });
    },
  });
  return el(
    "footer",
    { class: "cell site-footer foot-wrap", id: "contact", "data-section": "contact", "aria-labelledby": "cta-title" },
    videoScene(),
    el(
      "div",
      { class: "foot" },
      el("a", { class: "brand", href: "#top" }, sunflowerEl(), el("span", { text: site.name })),
      el("div", { class: "foot__links" }, el("span", { class: "foot__year", text: `\u00a9 ${site.year}` }), top)
    )
  );
}
/* ==========================================================================
   The screen
   ========================================================================== */

export function homeScreen() {
  return [
    heroSection(),
    workSection(),
    recommendationsSection(),
    aboutSection(),
    experienceSection(),
    educationSection(),
    skillsSection(),
    footer(),
  ];
}
