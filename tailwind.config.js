/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        slate: {
          850: '#151e2e',
          900: '#0f172a',
          950: '#020617',
        },
        neon: {
          blue: '#3b82f6',
          cyan: '#06b6d4',
          purple: '#a855f7',
          emerald: '#10b981'
        }
      }
    },
  },
  plugins: [],
}
