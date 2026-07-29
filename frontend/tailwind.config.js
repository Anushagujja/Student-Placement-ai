/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Support toggling dark mode via class if requested
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          light: '#DBEAFE',
          hover: '#1D4ED8',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
        text: '#1E293B',
        'text-secondary': '#64748B',
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(37, 99, 235, 0.05), 0 2px 12px -4px rgba(37, 99, 235, 0.03)',
        'card-hover': '0 10px 30px -5px rgba(37, 99, 235, 0.08), 0 4px 18px -7px rgba(37, 99, 235, 0.04)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.04)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
