/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./index.js",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkgreen: "#255938",
        fundal: "#F5EFE6",
        earth: "#b39283",
        beige: "#e9dcc3",
        bigbox: "#DDE6DE",
        smallbox: "#C5D9D0",
      },
    },
  },
  plugins: [],
};
