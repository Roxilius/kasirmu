/** @type {import('tailwindcss').Config} */
// Warna MIRROR dari @kasirmu/theme (tema "Mint Breeze") — jaga sinkron dengan web (globals.css).
// tailwind.config CJS tidak bisa import token TS ESM, jadi nilai disalin manual.
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1daa8b",
          50: "#eafbf4",
          100: "#d9f5ec",
          200: "#b8e8d9",
          300: "#7fe7c8",
          400: "#4fd1b5",
          500: "#1daa8b",
          600: "#169581",
          700: "#0f7a65",
          800: "#0c6353",
          900: "#0f3d33",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#ff8a65",
          light: "#ffab91",
          soft: "#ffe6dc",
          foreground: "#ffffff",
        },
        neutral: {
          50: "#f3faf7",
          100: "#ddf3eb",
          200: "#b8e8d9",
          300: "#9bc7bb",
          400: "#7a958c",
          500: "#3d5b53",
          600: "#2c463f",
          700: "#1e4a3e",
          800: "#163029",
          900: "#0f3d33",
          950: "#0a1f1a",
        },
        success: { DEFAULT: "#2e7d32", 500: "#43a047", soft: "#e7f5e9" },
        warning: { DEFAULT: "#f57f17", 500: "#f9a825", soft: "#fdf2e0" },
        danger: { DEFAULT: "#c62828", 500: "#e53935", soft: "#fdeceb" },
        info: { DEFAULT: "#0277bd", 500: "#039be5", soft: "#e7f1fb" },
        // semantic (light) — selaras semanticColors.light @kasirmu/theme
        background: "#eafbf4",
        foreground: "#0f3d33",
        card: "#ffffff",
        muted: "#ddf3eb",
        "muted-foreground": "#7a958c",
        border: "#b8e8d9",
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "16px",
        xl: "24px",
      },
    },
  },
  plugins: [],
};
