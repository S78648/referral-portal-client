/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: '#DBEAFE',
          text: '#1E40AF',
        },
        canvas: '#F8FAFC',
        surface: {
          DEFAULT: '#FFFFFF',
          low: '#F1F5F9',
          border: '#E2E8F0',
          hover: '#F8FAFC',
        },
        ink: {
          DEFAULT: '#0F172A',
          muted: '#475569',
          subtle: '#64748B',
        },
        emerald: {
          badge: '#D1FAE5',
          ink: '#065F46',
          main: '#059669',
        },
        amber: {
          badge: '#FEF3C7',
          ink: '#92400E',
          main: '#B45309',
        },
        rose: {
          badge: '#FFE4E6',
          ink: '#9F1239',
          main: '#E11D48',
        },
        teal: {
          badge: '#CCFBF1',
          ink: '#115E59',
          main: '#0F766E',
        },
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
      },
      fontFamily: {
        display: ['"Afacad Flux"', 'system-ui', 'sans-serif'],
        headline: ['"Afacad Flux"', 'system-ui', 'sans-serif'],
        body: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Spline Sans Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04)',
        elevated: '0 10px 25px -5px rgba(15, 23, 42, 0.1), 0 4px 10px -4px rgba(15, 23, 42, 0.06)',
      },
      transitionDuration: {
        state: '120ms',
      },
    },
  },
  plugins: [],
};
