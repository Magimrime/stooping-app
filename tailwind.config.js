/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./index.ts", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#4A7C59",
          yellow: "#F5C542",
          cream: "#FFF8E7",
        },
      },
    },
  },
  plugins: [],
};
