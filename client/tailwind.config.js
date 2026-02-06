/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0F172A', // Deep Navy
        secondary: '#D4AF37', // Royal Gold
        accent: '#1E293B', // Slate 800
        background: '#FAFAF9', // Warm Gray/Cream
        surface: '#FFFFFF', // White
        muted: '#94A3B8', // Slate 400
        border: '#E2E8F0', // Slate 200
        // Royal Palette
        royal: {
          blue: '#0F172A',
          gold: '#D4AF37',
          cream: '#FAFAF9',
          slate: '#334155',
          light: '#F1F5F9'
        },
        // Legacy mappings for compatibility
        candy: {
          red: '#EF4444',
          yellow: '#FFD93D',
          blue: '#334155',
          green: '#1E293B',
          purple: '#D4AF37',
          pink: '#94A3B8'
        }
      },
      backgroundImage: {
        'gradient-royal': 'linear-gradient(to right, #0F172A, #1E293B)',
        'gradient-gold': 'linear-gradient(135deg, #D4AF37 0%, #F59E0B 100%)',
        'gradient-subtle': 'linear-gradient(to bottom, #FAFAF9, #FFFFFF)',
        'gradient-candy': 'linear-gradient(to right, #0F172A, #334155)',
        'gradient-sunny': 'linear-gradient(135deg, #FAFAF9 0%, #F1F5F9 100%)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-out forwards',
        'slide-up': 'slideUp 0.8s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
