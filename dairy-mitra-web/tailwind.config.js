/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: { 50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc', 400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1', 800: '#075985', 900: '#0c4a6e', 950: '#082f49' },
        dairy: { 50: '#f6fdfa', 100: '#eefbfa', 200: '#daf6f5', 300: '#bceceb', 400: '#94ddde', 500: '#6dc5c7', 600: '#54a3a6', 700: '#468386', 800: '#3d686b', 900: '#365659' },

        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
        'wave': 'wave 15s linear infinite',
        'wave-slow': 'wave 25s linear infinite',
        'float': 'float 4s ease-in-out infinite',
        'slow-zoom': 'slowZoom 30s ease-in-out infinite alternate',
        'slow-float': 'slowFloat 8s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        wave: { '0%': { transform: 'translateX(0) translateZ(0) scaleY(1)' }, '50%': { transform: 'translateX(-25%) translateZ(0) scaleY(0.9)' }, '100%': { transform: 'translateX(-50%) translateZ(0) scaleY(1)' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        slowZoom: { '0%': { transform: 'scale(1)' }, '100%': { transform: 'scale(1.15)' } },
        slowFloat: { '0%, 100%': { transform: 'translateY(0) rotate(0deg)' }, '50%': { transform: 'translateY(-15px) rotate(1deg)' } },
      }
    },
  },
  plugins: [],
}
