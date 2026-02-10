/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'display': ['Bebas Neue', 'sans-serif'],
        'sans': ['Montserrat', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Brand colors - strada FAST
        primary: {
          DEFAULT: '#5ec8ea',
          50: '#f0faff',
          100: '#e0f4fe',
          200: '#b9ebfd',
          300: '#7cddfc',
          400: '#5ec8ea',
          500: '#5ec8ea',
          600: '#3ba8d4',
          700: '#2d89b3',
          800: '#296f91',
          900: '#265c77',
        },
        // Accent colors (use sparingly)
        accent: {
          yellow: '#fdc83e',
          pink: '#de5398',
        },
        // Dark theme colors (Revolut-style)
        dark: {
          DEFAULT: '#0D0D10',
          50: '#1c1c1e',
          100: '#2c2c2e',
          200: '#3a3a3c',
          300: '#48484a',
          400: '#636366',
          500: '#8e8e93',
          600: '#aeaeb2',
          700: '#c7c7cc',
          800: '#d1d1d6',
          900: '#e5e5ea',
          950: '#0D0D10',
        },
        // Semantic colors
        success: '#22c55e',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '20px',
        '4xl': '24px',
      },
      spacing: {
        'safe-bottom': 'env(safe-area-inset-bottom, 20px)',
        'safe-top': 'env(safe-area-inset-top, 0px)',
        '18': '4.5rem',
        '22': '5.5rem',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 4px 16px rgba(0, 0, 0, 0.4)',
        'glow': '0 0 20px rgba(94, 200, 234, 0.3)',
        'glow-lg': '0 0 40px rgba(94, 200, 234, 0.4)',
      },
      backgroundImage: {
        'gradient-header': 'linear-gradient(180deg, rgba(94, 200, 234, 0.12) 0%, rgba(10, 10, 10, 0) 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)',
        'gradient-cyan': 'linear-gradient(135deg, #5ec8ea 0%, #3ba8d4 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
