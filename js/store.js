// Tiny persisted store: localStorage with a silent in-memory fallback
// (private browsing, disabled storage, sandboxed iframes) plus pub/sub.

const KEY = "jeel-portfolio:v1";
const defaults = Object.freeze({
  theme: null, // "light" | "dark" | null (follow the OS)
  openRoles: ["tingworks"],
});

let memory = null;

function read() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
  } catch {
    return memory ? { ...memory } : { ...defaults };
  }
}

function write(state) {
  memory = { ...state };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: memory copy keeps the session working */
  }
}

let state = read();
const listeners = new Set();

export const store = {
  get(key) {
    return state[key];
  },
  set(key, value) {
    state = { ...state, [key]: value };
    write(state);
    listeners.forEach((fn) => fn(key, value, state));
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  reset() {
    state = { ...defaults };
    write(state);
    listeners.forEach((fn) => fn(null, null, state));
  },
};
