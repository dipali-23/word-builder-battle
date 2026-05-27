/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0f172a',     // Slate 900
          darker: '#020617',   // Slate 950
          light: '#f8fafc',    // Slate 50
          primary: '#6366f1',  // Indigo 500
          secondary: '#a855f7',// Purple 500
          accent: '#10b981',   // Emerald 500
          danger: '#ef4444',   // Red 500
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'neon-primary': '0 0 15px rgba(99, 102, 241, 0.4)',
        'neon-secondary': '0 0 15px rgba(168, 85, 247, 0.4)',
        'neon-accent': '0 0 15px rgba(16, 185, 129, 0.4)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
