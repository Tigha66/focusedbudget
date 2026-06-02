import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9f4",
          100: "#d6f0e4",
          200: "#aee0ca",
          300: "#7accab",
          400: "#45b389",
          500: "#22996f",
          600: "#157a59",
          700: "#11614a",
          800: "#104d3c",
          900: "#0e4033",
        },
      },
    },
  },
  plugins: [],
};

export default config;
