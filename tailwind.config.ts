import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        jeopardy: {
          navy: "#060B3B",
          blue: "#0B1B7A",
          tile: "#0A1F9E",
          tileHover: "#1739D6",
          gold: "#FFD700",
          amber: "#FFB800",
          electric: "#3FC7FF",
          purple: "#3B1E86",
          plum: "#1A0B3D",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "Haettenschweiler", "sans-serif"],
      },
      boxShadow: {
        tile: "inset 0 0 0 2px rgba(63,199,255,0.18), 0 10px 30px -12px rgba(0,0,0,0.9)",
        glow: "0 0 40px rgba(255,215,0,0.45)",
        glowBlue: "0 0 40px rgba(63,199,255,0.55)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(255,215,0,0.7)" },
          "70%": { boxShadow: "0 0 0 22px rgba(255,215,0,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(255,215,0,0)" },
        },
      },
      animation: {
        shimmer: "shimmer 2.5s linear infinite",
        floaty: "floaty 3s ease-in-out infinite",
        pulseRing: "pulseRing 1.4s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
