/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#4F46E5",
        secondary: "#7C3AED",
        background: "#0F172A",
        card: "#1E293B",
        text: "#F8FAFC",
      },
    },
  },
  plugins: [],
}
