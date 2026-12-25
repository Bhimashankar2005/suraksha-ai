import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Direct Brand Palette (SURAKSHA AI Identity)
        suraksha: {
          bg: {
            dark: "#080D18",
            "dark-secondary": "#101827",
            light: "#F8FAFC",
            "light-secondary": "#F1F5F9",
          },
          card: {
            dark: "#151F30",
            light: "#FFFFFF",
            "dark-hover": "#1A263B",
            "light-hover": "#F8FAFC",
          },
          border: {
            dark: "rgba(255, 255, 255, 0.08)",
            "dark-focus": "rgba(16, 185, 129, 0.4)",
            light: "#E2E8F0",
            "light-focus": "rgba(5, 150, 105, 0.4)",
          },
          accent: {
            DEFAULT: "#10B981", // Emerald-500
            secondary: "#34D399", // Emerald-400
            dark: "#059669", // Emerald-600
            subtle: "rgba(16, 185, 129, 0.12)",
          },
          danger: {
            DEFAULT: "#EF4444",
            subtle: "rgba(239, 68, 68, 0.12)",
          },
          warning: {
            DEFAULT: "#F59E0B",
            subtle: "rgba(245, 158, 11, 0.12)",
          },
          text: {
            "dark-main": "#F8FAFC",
            "dark-muted": "#94A3B8",
            "light-main": "#0F172A",
            "light-muted": "#64748B",
          },
        },
        // Semantic CSS Variables for Theme Flexibility
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1rem",
        "3xl": "1.25rem",
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        card: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
        "card-dark": "0 4px 20px -2px rgba(0, 0, 0, 0.5)",
        glow: "0 0 15px -3px rgba(16, 185, 129, 0.25)",
        "glow-danger": "0 0 15px -3px rgba(239, 68, 68, 0.25)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out forwards",
        "scale-in": "scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shimmer: "shimmer 2s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
