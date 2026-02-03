/** @type {import('tailwindcss').Config} */
/* eslint-env node */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
        colors: {
            "rabbit-red": "#ea2e0"
        }
    },
  },
  plugins: [],
}