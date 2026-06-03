/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        zc: {
          // brand
          red: '#D53A49',
          'red-700': '#B02E3B',
          'red-600': '#C5333F',
          'red-50': '#FBEAEC',
          'red-100': '#F6D6D9',
          // cinematic dark (for agent render tiles / inverted sections)
          ink: '#0A0809',
          'ink-800': '#15110F',
          'ink-700': '#221C19',
          // light surfaces (cool-neutral, leans 1% warm for "reliable")
          paper: '#FFFFFF',
          canvas: '#F7F7F5',
          'canvas-2': '#F1F1EE',
          line: '#E7E6E2',
          'line-strong': '#D8D7D1',
          // text
          text: '#16140F',
          'text-2': '#56544E',
          'text-3': '#8B897F',
          'text-inv': '#F6F2F0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      spacing: {
        4.5: '1.125rem',
        9.5: '2.375rem',
      },
      letterSpacing: {
        tightest: '-0.04em',
        'tighter-2': '-0.025em',
      },
      fontSize: {
        // editorial display scale
        'display-xl': ['clamp(2.75rem, 6vw, 5.25rem)', { lineHeight: '0.98', letterSpacing: '-0.04em' }],
        'display-lg': ['clamp(2.25rem, 4.5vw, 3.75rem)', { lineHeight: '1.02', letterSpacing: '-0.035em' }],
        'display-md': ['clamp(1.75rem, 3vw, 2.5rem)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '20px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,14,11,0.04), 0 1px 3px rgba(16,14,11,0.06)',
        'card-lg': '0 8px 30px rgba(16,14,11,0.08), 0 2px 8px rgba(16,14,11,0.05)',
        ring: '0 0 0 1px rgba(213,58,73,0.18)',
      },
      maxWidth: {
        content: '1200px',
        wide: '1320px',
      },
    },
  },
  plugins: [],
}
