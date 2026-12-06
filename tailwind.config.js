/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Sage / teal — acalmia, bem-estar
        primary: {
          50: '#f0faf6',
          100: '#dbf2e8',
          200: '#b9e5d3',
          300: '#8ad1b7',
          400: '#57b698',
          500: '#359b7d',
          600: '#267d65',
          700: '#206453',
          800: '#1c5043',
          900: '#184339',
          950: '#0b251f',
        },
        // Areia / dourado quente — detalhes premium
        accent: {
          50: '#fbf7ef',
          100: '#f5ebd8',
          200: '#ead4ae',
          300: '#ddb67c',
          400: '#d09b52',
          500: '#c68538',
          600: '#ac6a2c',
          700: '#8c5127',
          800: '#724226',
          900: '#5e3722',
        },
        neutral: {
          0: '#ffffff',
          50: '#f8f7f5',
          100: '#f0eeea',
          200: '#e2dfD8',
          300: '#cbc6bb',
          400: '#a9a294',
          500: '#8b8478',
          600: '#6f6a60',
          700: '#57534b',
          800: '#423e39',
          900: '#2b2825',
          950: '#1a1815',
        },
        success: { 50: '#f0fdf4', 500: '#22c55e', 600: '#16a34a', 700: '#15803d' },
        warning: { 50: '#fffbeb', 500: '#f59e0b', 600: '#d97706', 700: '#b45309' },
        error: { 50: '#fef2f2', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 20px -4px rgba(24, 67, 57, 0.12)',
        lift: '0 12px 40px -12px rgba(24, 67, 57, 0.25)',
      },
      animation: {
        'fade-up': 'fadeUp .5s ease both',
        'fade-in': 'fadeIn .3s ease both',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.55' },
        },
      },
    },
  },
  plugins: [],
};
