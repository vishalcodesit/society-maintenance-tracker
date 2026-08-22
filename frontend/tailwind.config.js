/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#f2f5ff",
          100: "#e6ebff",
          200: "#c9d4ff",
          300: "#a3b3ff",
          400: "#7b8cff",
          500: "#5a63f5",
          600: "#4640dd",
          700: "#3931b3",
          800: "#2f2b8f",
          900: "#282672",
        },
        accent: {
          50: "#fff7ed",
          100: "#ffedd5",
          500: "#f97316",
          600: "#ea580c",
        },
      },
      boxShadow: {
        soft: "0 1px 2px 0 rgb(15 23 42 / 0.04), 0 1px 3px 0 rgb(15 23 42 / 0.06)",
        card: "0 2px 8px -2px rgb(15 23 42 / 0.08), 0 1px 2px -1px rgb(15 23 42 / 0.06)",
        lift: "0 12px 24px -8px rgb(70 64 221 / 0.18)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #4640dd 0%, #5a63f5 50%, #7b8cff 100%)",
        "brand-radial": "radial-gradient(circle at top left, rgba(255,255,255,0.18), transparent 55%)",
      },
    },
  },
  plugins: [],
};
