/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1D9E75', dark: '#0F6E56', light: '#E1F5EE' },
      },
    },
  },
  plugins: [],
};
