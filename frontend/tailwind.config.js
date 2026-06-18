/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: '#08080c',       // Ultra deep ambient dark
          card: '#11121c',     // Lighter glassmorphic container background
          cardHover: '#161827',// Hover element backdrop
          border: '#222336',   // Gridline border style
          accent: '#00f2fe',   // Electric cyan accent
          accentHover: '#00d5e3',
          purple: '#7b2cbf',   // Royal purple accent
          pink: '#f72585',     // Hot pink for creative actions
          gold: '#f5a623',     // Warm gold warning / PM highlights
          success: '#10b981',  // Success indicator green
          danger: '#ef4444',   // Error/Delete indicator red
          text: '#f1f3f9',     // Main text
          textMuted: '#8a94a6',// Subtext
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 15px rgba(0, 242, 254, 0.15)',
        'glow-pink': '0 0 15px rgba(247, 37, 133, 0.2)',
      }
    },
  },
  plugins: [],
}
