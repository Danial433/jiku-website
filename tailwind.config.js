/** @type {import('tailwindcss').Config} */

export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Existing theme names: keep them working for current components.
        text: "#1f3329",
        background: "#d8f5e6",
        primary: "#7ed9ad", // decorative fills only, never text (1.46:1 on background)
        secondary: "#bdf3d7",
        accent: "#3f9f73", // decorative fills, borders, icons only (white on it is 3.27:1)

        // Sakura Win95 tokens (DESIGN.md > Palette). Mirrored as --win-* in main.css.
        ink: "#1f3329",
        muted: "#4f6b5d",
        desktop: "#d8f5e6",
        face: {
          DEFAULT: "#e8f5ee",
          shade: "#cfe3d8"
        },
        field: "#ffffff",
        bevel: {
          light: "#ffffff",
          shadow: "#6f9182",
          dark: "#1f3329"
        },
        title: {
          from: "#1e4d3a",
          to: "#2a7a57",
          teal: "#1f6f5c",
          inactive: "#a9c2b5"
        },
        link: "#256b4d",
        sakura: {
          DEFAULT: "#ff8fab",
          soft: "#ffd6e0",
          ink: "#a3264f"
        }
      },
      fontFamily: {
        // Body text everywhere (replaces Lato through Tailwind's preflight).
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', "system-ui", "sans-serif"],
        // Window chrome, buttons, taskbar, stats. Short labels only.
        pixel: ['"Pixelify Sans"', "Tahoma", '"Segoe UI"', "sans-serif"],
        // Metadata: dates, counts, status panes.
        mono: ['"IBM Plex Mono"', "ui-monospace", "Consolas", "monospace"]
      }
    }
  },
  plugins: []
};
