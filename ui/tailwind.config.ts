import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        ink: {
          50: "#f7f7f5",
          100: "#ececea",
          200: "#d8d8d4",
          400: "#888880",
          600: "#48483f",
          800: "#1f1f1c",
          900: "#0e0e0c",
        },
        accent: {
          DEFAULT: "#c25d3d",
          dim: "#8a3f25",
        },
        canonical: "#1f1f1c",
        alternate: "#888880",
      },
      borderRadius: {
        sharp: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
