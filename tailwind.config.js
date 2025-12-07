/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
      },
    },
  },
  plugins: [],
  // Prevenir conflictos con Angular Material
  corePlugins: {
    preflight: false, // Deshabilitar el reset de Tailwind para evitar conflictos con Material
  },
}

