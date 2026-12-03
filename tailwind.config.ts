import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#241B2B",
        plum: "#4B2547",
        rose: "#F7EDEF",
        gold: "#C6A36A",
        canvas: "#F8F7F5"
      },
      boxShadow: {
        soft: "0 12px 36px rgba(38, 23, 39, 0.06)"
      }
    }
  },
  plugins: []
};
export default config;
