import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Sampled from the temple's own photographs: marigold strings, kumkum,
      // the red granite wall behind the sanctum, and jasmine.
      colors: {
        saffron: {
          50: "#fdf3e3",
          100: "#f6e3c4",
          200: "#eecb94",
          300: "#e6ae5f",
          400: "#e99a3c",
          500: "#e07a16",
          600: "#b4560a",
          700: "#9a4708",
          800: "#7c3809",
          900: "#5c2a0a",
          950: "#381805",
        },
        vermillion: {
          DEFAULT: "#9c1c1c",
          light: "#fbeeea",
        },
        gold: {
          50: "#fcf6e4",
          100: "#f8ebc2",
          200: "#f3da92",
          400: "#f2b632",
          500: "#e0a21f",
          600: "#c08a1c",
          700: "#8f6512",
        },
        // Warm neutrals. Tailwind's default greys are blue and sat cold on
        // the cream; 400 and 500 are also dark enough to read as small text.
        gray: {
          50: "#faf6ef",
          100: "#f1eae0",
          200: "#e3d9cc",
          300: "#cbbdad",
          400: "#81746a",
          500: "#6b5e55",
          600: "#54483f",
          700: "#41362f",
          800: "#2f2520",
          900: "#241a16",
        },
        ivory: "#fbf5ea",
        cream: "#fbf7ef",
        background: "#fbf7ef",
        foreground: "#33130f",
      },
      // Both families are drawn for Kannada and Latin together, so the two
      // scripts sit side by side at the same weight and size.
      fontFamily: {
        serif: ["var(--font-tiro)", "Georgia", "serif"],
        sans: ["var(--font-anek)", "var(--font-anek-kn)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.8s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
