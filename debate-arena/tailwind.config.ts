import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        pro: {
          DEFAULT: "#06b6d4",
          dark: "#0891b2",
          glow: "rgba(6,182,212,0.3)",
        },
        con: {
          DEFAULT: "#f97316",
          dark: "#ea580c",
          glow: "rgba(249,115,22,0.3)",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "pulse-pro": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(6,182,212,0.4)" },
          "50%": { boxShadow: "0 0 0 8px rgba(6,182,212,0)" },
        },
        "pulse-con": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(249,115,22,0.4)" },
          "50%": { boxShadow: "0 0 0 8px rgba(249,115,22,0)" },
        },
        "ticker": {
          "0%": { strokeDashoffset: "0" },
          "100%": { strokeDashoffset: "283" },
        },
        "slide-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "glow-pro": {
          "0%, 100%": { textShadow: "0 0 20px rgba(6,182,212,0.5)" },
          "50%": { textShadow: "0 0 40px rgba(6,182,212,0.8)" },
        },
        "glow-con": {
          "0%, 100%": { textShadow: "0 0 20px rgba(249,115,22,0.5)" },
          "50%": { textShadow: "0 0 40px rgba(249,115,22,0.8)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-pro": "pulse-pro 2s infinite",
        "pulse-con": "pulse-con 2s infinite",
        "slide-in": "slide-in 0.3s ease-out",
        "glow-pro": "glow-pro 2s ease-in-out infinite",
        "glow-con": "glow-con 2s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
