/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        erp: {
          canvas: 'var(--bg-canvas)',
          surface: 'var(--bg-surface)',
          subtle: 'var(--bg-subtle)',
          chrome: 'var(--bg-chrome)',
          raised: 'var(--bg-raised)',
          line: 'var(--border-line)',
          'line-strong': 'var(--border-strong)',
          strong: 'var(--text-strong)',
          body: 'var(--text-body)',
          muted: 'var(--text-muted)',
          brand: 'var(--brand-primary)',
          'brand-hover': 'var(--brand-hover)',
          'brand-soft': 'var(--brand-soft)',
          'brand-text': 'var(--brand-text)',
          'on-brand': 'var(--on-brand)',
          gold: 'var(--gold-accent)',
          'gold-soft': 'var(--gold-soft)',
          'gold-text': 'var(--gold-text)',
          terracotta: 'var(--terracotta-accent)',
        },
        padi: {
          primary: '#173f2e',
          dark: '#0d110f',
          surface: 'var(--bg-surface)',
          canvas: 'var(--bg-canvas)',
          accent: '#52b788',
          gold: '#d49a3a',
          terracotta: '#9a3412',
          reject: '#dc2626',
          card: 'var(--bg-surface)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        display: ['"Instrument Serif"', '"Plus Jakarta Sans"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      borderRadius: {
        control: '8px',
        card: '12px',
        window: '12px',
      },
      keyframes: {
        'marquee-scroll': {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'border-beam-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'marquee-scroll': 'marquee-scroll var(--marquee-duration, 34s) linear infinite',
        'border-beam-spin': 'border-beam-spin var(--beam-duration, 8s) linear infinite',
      },
    },
  },
  plugins: [],
};
