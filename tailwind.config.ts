import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#08131b",
        panel: "#0f1f2b",
        line: "rgba(255,255,255,0.1)",
        accent: "#69f0ae",
        accent2: "#4dd0e1",
        danger: "#ff8a80"
      },
      boxShadow: {
        glow: "0 20px 80px rgba(77, 208, 225, 0.18)"
      },
      backgroundImage: {
        haze:
          "radial-gradient(circle at top left, rgba(105,240,174,.18), transparent 36%), radial-gradient(circle at top right, rgba(77,208,225,.15), transparent 28%), linear-gradient(180deg, #071118 0%, #08131b 100%)"
      }
    }
  },
  plugins: []
};

export default config;
