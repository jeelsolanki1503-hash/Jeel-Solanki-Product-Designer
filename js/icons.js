// Inline SVG icon map. The only source of icons in the project.
// Stroke icons share one grid: 24x24, 1.75 stroke, round caps.

const stroke = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const icons = {
  home: stroke('<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>'),
  work: stroke('<rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17"/>'),
  about: stroke('<circle cx="12" cy="8.5" r="3.75"/><path d="M4.75 20c.9-3.7 3.9-5.75 7.25-5.75s6.35 2.05 7.25 5.75"/>'),
  career: stroke('<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><path d="M6 8v8M11 6h9M11 12h9M11 18h6"/>'),
  skills: stroke('<path d="M12 3.5l2.1 4.6 5 .6-3.7 3.4 1 5-4.4-2.5-4.4 2.5 1-5L4.9 8.7l5-.6z"/>'),
  arrowUpRight: stroke('<path d="M7 17 17 7M8 7h9v9"/>'),
  arrowRight: stroke('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowLeft: stroke('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  arrowUp: stroke('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  chevronDown: stroke('<path d="m6 9 6 6 6-6"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M7 4.9v14.2a1 1 0 0 0 1.52.85l11.3-7.1a1 1 0 0 0 0-1.7L8.52 4.05A1 1 0 0 0 7 4.9z"/></svg>',
  pause: stroke('<path d="M9 5v14M15 5v14"/>'),
  sun: stroke('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  moon: stroke('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  // Speaker: a small box, the cone, and three sound waves
  music: stroke(
    '<rect x="2" y="8.6" width="4" height="6.8" rx="1"/>' +
      '<path d="M6 8.6l5.1-4.1a.6.6 0 0 1 1 .5v14a.6.6 0 0 1-1 .5L6 15.4"/>' +
      '<path d="M15 9.9a3 3 0 0 1 0 4.2M17.3 7.5a6.3 6.3 0 0 1 0 9M19.7 5.1a9.6 9.6 0 0 1 0 13.8"/>'
  ),
  phone: stroke('<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  mail: stroke('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7.5 8 5.5 8-5.5"/>'),
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M5.2 8.6h3v10.2h-3zM6.7 4a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10.2 8.6h2.9V10h.04c.4-.76 1.4-1.6 2.9-1.6 3.1 0 3.7 2.05 3.7 4.7v5.6h-3v-5c0-1.2 0-2.7-1.65-2.7s-1.9 1.3-1.9 2.6v5.1h-3z"/></svg>',
  resume: stroke('<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>'),
  close: stroke('<path d="M6 6l12 12M18 6 6 18"/>'),
  copy: stroke('<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>'),
  check: stroke('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  image: stroke('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.75"/><path d="m20.5 16-5-5-9 8.5"/>'),
  pencil: stroke('<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>'),
  quote: '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><path d="M13 7.5C7.6 9.3 4 13.6 4 19.2 4 22.8 6.2 25 9.1 25c2.6 0 4.6-2 4.6-4.6 0-2.5-1.8-4.3-4.2-4.3-.5 0-1 .1-1.3.2.6-2.8 3.1-5.2 6-6.3zm14 0c-5.4 1.8-9 6.1-9 11.7 0 3.6 2.2 5.8 5.1 5.8 2.6 0 4.6-2 4.6-4.6 0-2.5-1.8-4.3-4.2-4.3-.5 0-1 .1-1.3.2.6-2.8 3.1-5.2 6-6.3z"/></svg>',
  sparkle: stroke('<path d="M12 3.5c.6 4.2 2.3 6 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.5 5.9-2.3 6.5-6.5zM18.5 16c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5z"/>'),
  clock: stroke('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
};

/** Returns an icon's SVG markup. Unknown names fall back to "sparkle". */
export function icon(name) {
  return icons[name] || icons.sparkle;
}
