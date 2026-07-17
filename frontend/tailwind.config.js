/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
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
