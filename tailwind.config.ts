import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";
import plugin from "tailwindcss/plugin";

export default {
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
      screens: {
        "2xl": "1400px",
      },
    },
    // Replaced, not extended: every rounded-* and shadow-* already in the markup takes the brand value. One radius
    // for controls and sheets, and one shadow, only for things that float above the page.
    borderRadius: {
      none: "0",
      sm: "calc(var(--radius) / 2)",
      DEFAULT: "var(--radius)",
      md: "var(--radius)",
      lg: "var(--radius)",
      xl: "var(--radius)",
      "2xl": "var(--radius)",
      "3xl": "var(--radius)",
      "4xl": "var(--radius)",
      full: "9999px",
    },
    boxShadow: {
      none: "none",
      sm: "none",
      DEFAULT: "none",
      md: "var(--shadow-pop)",
      lg: "var(--shadow-pop)",
      xl: "var(--shadow-pop)",
      "2xl": "var(--shadow-pop)",
      inner: "none",
    },
    // No glass: sticky bars and floating panels are opaque, so backdrop-blur-* generates nothing.
    backdropBlur: { none: "0" },
    extend: {
      // The fonts the app actually loads (see styles/foundation.css and styles/typography.css).
      // Five steps and no more, the way a prayer book is set: small labels 13 (for reading outdoors), controls 15,
      // reading 17, section heads 20, titles 30 (36 and 48 only for the landing page on wide screens). Sizes in
      // between snap to the nearest step.
      fontSize: {
        xs: ["0.8125rem", { lineHeight: "1.15rem" }],
        sm: ["0.9375rem", { lineHeight: "1.4rem" }],
        base: ["1.0625rem", { lineHeight: "1.65rem" }],
        lg: ["1.0625rem", { lineHeight: "1.65rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.25rem", { lineHeight: "1.75rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "5xl": ["2.25rem", { lineHeight: "2.5rem" }],
        "6xl": ["3rem", { lineHeight: "1.05" }],
      },
      fontFamily: {
        sans: ["Atkinson Hyperlegible Next Variable", "ui-sans-serif", "system-ui", "sans-serif"],
        // Alegreya, through --font-heading (see styles/foundation.css).
        display: ["var(--font-heading)"],
        serif: ["Alegreya Variable", "Georgia", "Times New Roman", "serif"],
        // Designations and numerals only (section numbers, timers, counts), never words.
        numeral: ["Barlow Condensed", "Arial Narrow", "sans-serif"],
      },
      transitionTimingFunction: { brand: "cubic-bezier(0.2, 0, 0, 1)" },
      // Every color comes from the active theme's variables (styles/brand.css). Use these instead of Tailwind's
      // stock palette (red-500, lime-700, ...), which would ignore the theme.
      colors: {
        success: "hsl(var(--success))",
        hover: "hsl(var(--hover))",
        rubric: "hsl(var(--rubric))",
        brass: "hsl(var(--brass))",
        field: "hsl(var(--field))",
        season: "hsl(var(--season))",
        cinnabar: "hsl(var(--cinnabar))",
        "icon-gold": "hsl(var(--icon-gold))",
        "liturgical-warm": "hsl(var(--liturgical-warm))",
        "byzantine-blue": "hsl(var(--byzantine-blue))",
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
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      keyframes: {
        // Open and close with opacity and a small slide only (both run on the GPU). The panel takes its height at
        // once, so nothing below has to re-lay out on every frame.
        "accordion-down": {
          from: { opacity: "0", transform: "translateY(-4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "accordion-up": {
          from: { opacity: "1", transform: "translateY(0)" },
          to: { opacity: "0", transform: "translateY(-4px)" },
        },
        // A slow candle-like drift for the homepage glow.
        drift: {
          "0%, 100%": { transform: "translate3d(-50%, 0, 0) scale(1)", opacity: "0.55" },
          "50%": { transform: "translate3d(-46%, 1.5rem, 0) scale(1.12)", opacity: "0.85" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        drift: "drift 14s ease-in-out infinite",
      },
    },
  },
  plugins: [
    tailwindcssAnimate,
    // touch: styles for finger input only (phones, tablets), so tap targets can grow to 44px without changing the mouse layout.
    plugin(({ addVariant }) => addVariant("touch", "@media (pointer: coarse)")),
    // shortphone: small phones (narrow and under 760px tall), where Today tightens so Begin and the shield prayers fit
    // on the first screen.
    plugin(({ addVariant }) => addVariant("shortphone", "@media (max-width: 639px) and (max-height: 760px)")),
  ],
} satisfies Config;
