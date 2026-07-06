import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces (near-black premium)
        page: '#0B0B0D',
        surface: {
          1: '#141416',
          2: '#1A1A1D',
          3: '#212125',
        },
        // Copper / amber accent family (Lapiz group aesthetic)
        copper: {
          DEFAULT: '#B87333',
          bright: '#BE7F3E', // chart series 1 (validated on dark surface)
          hover: '#C88A4A',
          muted: '#8A5A28',
          soft: 'rgba(184,115,51,0.14)',
        },
        // Ink
        ink: {
          primary: '#F5F4F1',
          secondary: '#A8A69E',
          muted: '#6E6C66',
        },
        // Status (fixed, never themed as series)
        open: '#0ca30c',
        lost: '#d03b3b',
        warn: '#fab219',
        // Validated categorical series (dark surface #141416)
        series: {
          1: '#BE7F3E',
          2: '#3987e5',
          3: '#199e70',
          4: '#9085e9',
          5: '#d55181',
          6: '#5b9bd1',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
      },
      borderColor: {
        hairline: 'rgba(255,255,255,0.08)',
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
        glow: '0 0 0 1px rgba(184,115,51,0.35), 0 8px 30px -8px rgba(184,115,51,0.25)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both',
      },
    },
  },
  plugins: [],
};

export default config;
