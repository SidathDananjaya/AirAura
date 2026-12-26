import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "ui-sans-serif", "sans-serif"],
      },
      colors: {
        // Deep space ink: dark theme surfaces, and dark pills/buttons in light theme.
        ink: {
          950: "#050a14",
          900: "#0a1220",
          850: "#0f1a2c",
          800: "#16223a",
          700: "#24324d",
        },
        // Soft sky mist: light theme backgrounds.
        mist: {
          50: "#f6f9fb",
          100: "#edf2f6",
          200: "#dfe7ee",
          300: "#c9d6e2",
          400: "#a9bccd",
        },
        // Lagoon teal: the brand accent.
        lagoon: {
          50: "#ecfbfa",
          100: "#cff3f1",
          200: "#a3e7e3",
          300: "#6fd3cf",
          400: "#2fbab6",
          500: "#109ea3",
          600: "#0c8186",
          700: "#0b676c",
          800: "#0d5357",
        },
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        card: "0 1px 0 0 rgb(255 255 255 / 0.9) inset, 0 20px 50px -24px rgb(30 55 90 / 0.28), 0 4px 14px -6px rgb(30 55 90 / 0.08)",
        "card-dark": "0 1px 0 0 rgb(255 255 255 / 0.06) inset, 0 30px 60px -30px rgb(0 0 0 / 0.7)",
        float: "0 18px 40px -12px rgb(20 40 70 / 0.35)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(18px)", filter: "blur(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)", filter: "blur(0)" },
        },
        "grow-x": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        "grow-y": {
          "0%": { transform: "scaleY(0)" },
          "100%": { transform: "scaleY(1)" },
        },
        "slide-to": {
          "0%": { left: "0%" },
          "100%": { left: "var(--to)" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(0.6)" },
          "60%": { opacity: "1", transform: "scale(1.06)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        heartbeat: {
          "0%, 40%, 100%": { transform: "scale(1)" },
          "15%": { transform: "scale(1.25)" },
          "28%": { transform: "scale(1.1)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.25" },
          "50%": { opacity: "1" },
        },
        draw: {
          // Negative insets leave room for the stroke's width and round caps.
          "0%": { clipPath: "inset(-1rem 100% -1rem -1rem)" },
          "100%": { clipPath: "inset(-1rem)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(-4%, 0, 0)" },
          "50%": { transform: "translate3d(4%, 2%, 0)" },
        },
      },
      animation: {
        rise: "rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both",
        "grow-x": "grow-x 1s cubic-bezier(0.22, 1, 0.36, 1) both",
        "grow-y": "grow-y 0.9s cubic-bezier(0.22, 1, 0.36, 1) both",
        "slide-to": "slide-to 1.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        pop: "pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 1.8s infinite",
        "pulse-ring": "pulse-ring 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite",
        heartbeat: "heartbeat 1.6s ease-in-out infinite",
        twinkle: "twinkle 4s ease-in-out infinite",
        drift: "drift 40s ease-in-out infinite",
        draw: "draw 1.8s cubic-bezier(0.65, 0, 0.35, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
