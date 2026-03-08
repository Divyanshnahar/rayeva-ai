/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        forest: {
          50: "#f0faf0",
          100: "#dcf5dc",
          200: "#bbebbb",
          300: "#86d986",
          400: "#4fc24f",
          500: "#2da82d",
          600: "#1f8a1f",
          700: "#1a6e1a",
          800: "#185718",
          900: "#154915",
        },
        earth: {
          50: "#fdf8f0",
          100: "#faeedd",
          200: "#f4dabc",
          300: "#ecc08e",
          400: "#e29e5e",
          500: "#d97f3a",
          600: "#c9642a",
          700: "#a74e24",
          800: "#864025",
          900: "#6c3621",
        },
        slate: {
          950: "#0a0f0a",
        },
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
        shimmer: "shimmer 2s infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
