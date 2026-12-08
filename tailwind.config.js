/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#F8FAFC',
          subtle: '#F1F5F9',
          border: '#CBD5E1',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#F8FAFC',
          muted: '#F1F5F9',
          border: '#CBD5E1',
        },
        forest: {
          DEFAULT: '#064E3B',
          light: '#047857',
          dark: '#022C22',
        },
        emerald: {
          DEFAULT: '#059669',
          light: '#10B981',
          dark: '#047857',
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
          950: '#022C22',
        },
        sky: {
          DEFAULT: '#0284C7',
          light: '#38BDF8',
          dark: '#0369A1',
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
          800: '#075985',
          900: '#0C4A6E',
        },
        fresh: {
          DEFAULT: '#059669',
          light: '#10B981',
          dark: '#047857',
        },
        sage: {
          DEFAULT: '#CBD5E1',
          light: '#E2E8F0',
          dark: '#94A3B8',
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
        },
        cream: '#FFFFFF',
        offwhite: '#FFFFFF',
        charcoal: {
          DEFAULT: '#090D16',
          light: '#1E293B',
          dark: '#000000',
          950: '#000000',
          900: '#090D16',
          800: '#1E293B',
          700: '#334155',
        },
        muted: {
          DEFAULT: '#334155', // Upgraded to Slate-700 (7.8:1 contrast on white - WCAG AAA)
          light: '#475569',   // Upgraded to Slate-600 (5.6:1 contrast)
          dark: '#0F172A',    // Deep Slate-900 (15:1 contrast)
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'soft-xs': '0 1px 3px 0 rgba(15, 23, 42, 0.04)',
        'soft': '0 4px 16px -2px rgba(15, 23, 42, 0.04), 0 2px 6px -1px rgba(15, 23, 42, 0.02)',
        'soft-md': '0 8px 24px -4px rgba(15, 23, 42, 0.06), 0 3px 8px -2px rgba(15, 23, 42, 0.03)',
        'soft-lg': '0 16px 36px -6px rgba(15, 23, 42, 0.08), 0 6px 14px -3px rgba(15, 23, 42, 0.03)',
        'soft-xl': '0 24px 50px -10px rgba(15, 23, 42, 0.1), 0 8px 20px -4px rgba(15, 23, 42, 0.04)',
        'card': '0 2px 10px -1px rgba(15, 23, 42, 0.04), 0 1px 4px 0 rgba(15, 23, 42, 0.02)',
        'card-hover': '0 14px 30px -4px rgba(16, 185, 129, 0.12), 0 4px 12px -2px rgba(15, 23, 42, 0.04)',
        'float': '0 20px 40px -8px rgba(16, 185, 129, 0.2)',
        'eco': '0 8px 25px -4px rgba(16, 185, 129, 0.08)',
        'eco-lg': '0 16px 35px -8px rgba(16, 185, 129, 0.16)',
        'eco-glow': '0 0 25px rgba(16, 185, 129, 0.25)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 2.5s ease-in-out infinite',
        'spin-slow': 'spin 16s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-8px) rotate(1deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.9', transform: 'scale(1.015)' },
        }
      }
    },
  },
  plugins: [],
}
