import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      animation: {
        shimmer: "shimmer 2s infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "calc(200% + 100px) 0" },
        },
      },
    },
  },
};

export default config;
