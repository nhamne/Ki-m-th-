/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#4864f4',
        secondary: '#f16ab6',
      },
      boxShadow: {
        'primary-soft': '0 22px 52px rgba(72, 100, 244, 0.38)',
        'card': '0 16px 32px rgba(72, 100, 244, 0.16)',
      },
    },
  },
  plugins: [],
};
