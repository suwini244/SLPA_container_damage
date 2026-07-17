/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        slpa: {
          blue: "#00AFEF",
          blueDark: "#0284C7",
          gold: "#F2B209",
          bg: "#F8FAFC",
          border: "#E5E7EB",
          text: "#0F172A",
        },
      },
    },
  },
  plugins: [],
};
