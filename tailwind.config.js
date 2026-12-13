/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,css}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f1ff", 100: "#ebe4ff", 200: "#d9cbff", 300: "#bea2ff",
          400: "#a071ff", 500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9",
          800: "#5b21b6", 900: "#4c1d95"
        },
        pink: { brand: "#f472b6" },
        night: { bg: "#000000", card: "#0a0a0f", edge: "#1c1c24" }
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["DM Sans", "sans-serif"]
      }
    }
  },
  plugins: []
};
