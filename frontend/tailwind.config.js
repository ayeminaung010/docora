const { colors: c } = require("./constant/theme");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./navigation/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  // "class" so the web build does not crash when the browser toggles color scheme; the app is light-only.
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        // Alata echoes the Docora wordmark; body text stays on the platform font.
        display: ["Alata-Regular"],
      },
      colors: {
        primary: { DEFAULT: c.primary, wash: c.primaryWash },
        background: { DEFAULT: c.paper },
        card: c.card,
        ink: c.ink,
        muted: c.muted,
        faint: c.faint,
        rule: c.rule,
        success: { DEFAULT: c.success, wash: c.successWash },
        warn: { DEFAULT: c.warn, wash: c.warnWash },
        danger: { DEFAULT: c.danger, wash: c.dangerWash },
        star: c.star,
      },
    },
  },
  plugins: [],
};
