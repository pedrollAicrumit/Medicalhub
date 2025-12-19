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
          50: '#eef9ff',
          100: '#d9f1ff',
          200: '#bce8ff',
          300: '#8edaff',
          400: '#59c3ff',
          500: '#33a5ff',
          600: '#1b86f5',
          700: '#146de1',
          800: '#1759b6',
          900: '#194c8f',
          950: '#142f57',
        },
        secondary: {
          50: '#f0fdf6',
          100: '#dcfceb',
          200: '#bbf7d8',
          300: '#86efba',
          400: '#4ade94',
          500: '#22c572',
          600: '#16a35b',
          700: '#15804a',
          800: '#16653d',
          900: '#145334',
          950: '#052e1a',
        },
        accent: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef',
          600: '#c026d3',
          700: '#a21caf',
          800: '#86198f',
          900: '#701a75',
          950: '#4a044e',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'float-fast': 'float 4s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'gradient': 'gradient 8s ease infinite',
        'spin-slow': 'spin 20s linear infinite',
        'bounce-slow': 'bounce 3s infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(51, 165, 255, 0.5)' },
          '100%': { boxShadow: '0 0 40px rgba(51, 165, 255, 0.8), 0 0 60px rgba(34, 197, 114, 0.4)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      boxShadow: {
        '3d': '0 20px 50px -12px rgba(0, 0, 0, 0.25)',
        '3d-lg': '0 35px 60px -15px rgba(0, 0, 0, 0.3)',
        'glow': '0 0 40px rgba(51, 165, 255, 0.3)',
        'glow-green': '0 0 40px rgba(34, 197, 114, 0.3)',
        'glow-purple': '0 0 40px rgba(217, 70, 239, 0.3)',
      },
      perspective: {
        '1000': '1000px',
        '2000': '2000px',
      }
    },
  },
  plugins: [],
}
