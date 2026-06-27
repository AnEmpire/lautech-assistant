/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10172A",
        panel: "#1B2440",
        border: "#28324A",
        paper: "#F6F3EC",
        signal: "#FF5A1F",
        helper: "#5B8C8C",
        muted: "#7C88A8",
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "'IBM Plex Mono'", "monospace"],
        sans: ["Inter", "Helvetica Neue", "sans-serif"],
      },
    },
  },
  plugins: [],
};
