/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        espresso: {
          DEFAULT: "rgb(var(--c-bg) / <alpha-value>)",
          dark: "rgb(var(--c-bg-dark) / <alpha-value>)",
          deep: "rgb(var(--c-bg-deep) / <alpha-value>)",
          soft: "rgb(var(--c-surface-soft) / <alpha-value>)",
        },
        mocha: {
          DEFAULT: "rgb(var(--c-surface) / <alpha-value>)",
          light: "rgb(var(--c-surface-light) / <alpha-value>)",
          hover: "rgb(var(--c-surface-hover) / <alpha-value>)",
        },
        caramel: {
          DEFAULT: "rgb(var(--c-accent) / <alpha-value>)",
          light: "rgb(var(--c-accent-light) / <alpha-value>)",
          dark: "rgb(var(--c-accent-dark) / <alpha-value>)",
          muted: "var(--c-accent-muted)",
        },
        cream: {
          DEFAULT: "rgb(var(--c-text) / <alpha-value>)",
          muted: "rgb(var(--c-text-muted) / <alpha-value>)",
          dim: "rgb(var(--c-text-dim) / <alpha-value>)",
        },
        borderbrown: {
          DEFAULT: "rgb(var(--c-border) / <alpha-value>)",
          subtle: "rgb(var(--c-border-subtle) / <alpha-value>)",
        },
        status: {
          success: "#5E9A69",
          warning: "#C9922E",
          danger: "#C25B52",
          info: "#5C89A6",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "var(--shadow-card)",
        elevated: "var(--shadow-elevated)",
      },
    },
  },
  plugins: [],
};

export default config;
