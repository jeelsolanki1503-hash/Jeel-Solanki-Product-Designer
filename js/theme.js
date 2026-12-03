// Theme: OS preference by default, visitor override persisted.
// Shared by every page so the choice follows the visitor around the site.

import { themeSwitch } from "./components.js";
import { store } from "./store.js";

const osDark = window.matchMedia("(prefers-color-scheme: dark)");

const effectiveDark = () => {
  const chosen = store.get("theme");
  return chosen ? chosen === "dark" : osDark.matches;
};

function applyTheme() {
  const chosen = store.get("theme");
  if (chosen) document.documentElement.dataset.theme = chosen;
  else delete document.documentElement.dataset.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", effectiveDark() ? "#0e0a06" : "#f4e6c2");
}

/** Applies the saved theme and returns the toggle button (with .node). */
export function createThemeToggle() {
  const theme = themeSwitch({
    isDark: effectiveDark(),
    onChange: (dark) => {
      store.set("theme", dark ? "dark" : "light");
      applyTheme();
    },
  });
  osDark.addEventListener("change", () => {
    if (!store.get("theme")) {
      applyTheme();
      theme.render(effectiveDark());
    }
  });
  applyTheme();
  return theme;
}
