import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Neutral ramp — off-white to near-black, OKLCH-derived
        neutral: {
          0:   'oklch(99% 0.002 60)',
          50:  'oklch(97% 0.004 60)',
          100: 'oklch(94% 0.006 60)',
          200: 'oklch(88% 0.008 60)',
          300: 'oklch(78% 0.008 60)',
          400: 'oklch(64% 0.008 60)',
          500: 'oklch(50% 0.008 60)',
          600: 'oklch(38% 0.008 60)',
          700: 'oklch(28% 0.008 60)',
          800: 'oklch(18% 0.008 60)',
          900: 'oklch(12% 0.006 60)',
          950: 'oklch(8%  0.004 60)',
        },
        // Accent — warm champagne/gold for luxury fashion
        accent: {
          50:  'oklch(97% 0.018 75)',
          100: 'oklch(93% 0.038 72)',
          200: 'oklch(87% 0.065 68)',
          300: 'oklch(80% 0.090 64)',
          400: 'oklch(72% 0.110 62)',
          500: 'oklch(64% 0.120 60)',
          600: 'oklch(55% 0.115 58)',
          700: 'oklch(45% 0.100 56)',
          800: 'oklch(34% 0.080 55)',
          900: 'oklch(24% 0.055 54)',
          950: 'oklch(16% 0.035 53)',
        },
        // Semantic surface aliases (reference CSS vars)
        surface: 'var(--color-surface)',
        'surface-raised': 'var(--color-surface-raised)',
        border: 'var(--color-border)',
        'text-muted': 'var(--color-text-muted)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
      },
      boxShadow: {
        sm:  '0 1px 2px oklch(0% 0 0 / 0.06), 0 0 0 1px oklch(0% 0 0 / 0.04)',
        DEFAULT: '0 2px 8px oklch(0% 0 0 / 0.08), 0 0 0 1px oklch(0% 0 0 / 0.04)',
        md:  '0 4px 16px oklch(0% 0 0 / 0.10), 0 0 0 1px oklch(0% 0 0 / 0.04)',
        lg:  '0 8px 32px oklch(0% 0 0 / 0.12), 0 0 0 1px oklch(0% 0 0 / 0.05)',
        xl:  '0 16px 48px oklch(0% 0 0 / 0.14), 0 0 0 1px oklch(0% 0 0 / 0.05)',
        none: 'none',
      },
      spacing: {
        px: '1px',
        0: '0',
        0.5: '2px',
        1: '4px',
        1.5: '6px',
        2: '8px',
        2.5: '10px',
        3: '12px',
        3.5: '14px',
        4: '16px',
        5: '20px',
        6: '24px',
        7: '28px',
        8: '32px',
        9: '36px',
        10: '40px',
        11: '44px',
        12: '48px',
        14: '56px',
        16: '64px',
        20: '80px',
        24: '96px',
        28: '112px',
        32: '128px',
      },
      transitionDuration: {
        fast: '120ms',
        DEFAULT: '180ms',
        slow: '240ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}

export default config
