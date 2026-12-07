import { ref } from "vue";

/*
|--------------------------------------------------------------------------
| Jiku OS themes (Display Properties)
|--------------------------------------------------------------------------
|
| A theme changes the desktop wallpaper, the text colour used directly on the
| desktop, the title bar colour and the selection highlight. Window faces,
| fields and the taskbar stay light in every theme, so text inside windows
| keeps its contrast. The colour values live in src/assets/main.css under
| [data-theme="..."]; this file only picks which one is active.
|
| Contrast (WCAG, measured): see DESIGN.md > Themes.
|
*/

export const THEMES = [
  { id: "lucky-star", themeColor: "#c87fb4" },
  { id: "sakura-mint", themeColor: "#d8f5e6" },
  { id: "classic-teal", themeColor: "#008080" },
  { id: "twilight-shrine", themeColor: "#1c2340" },
  { id: "blossom-cream", themeColor: "#fbf1e6" }
];

const STORAGE_KEY = "jiku-theme";
const DEFAULT_THEME = "lucky-star";

function readStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEMES.some((theme) => theme.id === stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function applyTheme(id) {
  document.documentElement.dataset.theme = id;

  const theme = THEMES.find((item) => item.id === id);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && theme) meta.setAttribute("content", theme.themeColor);
}

const currentTheme = ref(readStoredTheme());
const displayPropertiesOpen = ref(false);

// Applied when this module is first imported (main.js), before the app mounts,
// so the saved wallpaper shows without a flash of the default one.
applyTheme(currentTheme.value);

export function useTheme() {
  function setTheme(id) {
    if (!THEMES.some((theme) => theme.id === id)) return;

    currentTheme.value = id;
    applyTheme(id);

    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Storage can be blocked (private mode); the theme still applies for this visit.
    }
  }

  return {
    themes: THEMES,
    currentTheme,
    setTheme,
    displayPropertiesOpen,
    openDisplayProperties: () => {
      displayPropertiesOpen.value = true;
    },
    closeDisplayProperties: () => {
      displayPropertiesOpen.value = false;
    }
  };
}
