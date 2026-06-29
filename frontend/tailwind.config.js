/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf8f6',
          100: '#f2e8e5',
          200: '#eaddd7',
          300: '#e0cec7',
          400: '#d2bab0',
          500: '#a3a847', // Un verde oliva/dorado, o quizás un café cacao. Usaremos café/terracota
          600: '#8c4b31', // Cacao
          700: '#6b3621',
          800: '#4a2517',
          900: '#3d1b11',
        },
        cacao: '#4A2511',
        oro: '#D4AF37',
        hoja: '#4F7942',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
