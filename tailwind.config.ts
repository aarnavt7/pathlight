import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: "var(--brand-orange)",
        hud: {
          base: "var(--hud-base)",
          panel: "var(--hud-panel)",
          line: "var(--hud-line)",
          fg: "var(--hud-fg)",
          muted: "var(--hud-muted)",
          accent: "var(--hud-accent)",
          ok: "var(--hud-ok)",
          warn: "var(--hud-warn)",
          danger: "var(--hud-danger)",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["SFMono-Regular", "Consolas", "Liberation Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
