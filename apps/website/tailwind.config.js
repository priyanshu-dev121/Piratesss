/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#070B14',
        slatebase: '#0C1322',
        surface: '#121B2E',
        mist: '#F2F1EC',
        pewter: '#93A0B4',
        tidal: '#8EB5C9',
        sea: '#4CA1AD',
        seadeep: '#215B66',
        brass: '#C8A978',
        brassdeep: '#9E7F51',
        indigoflare: '#5B60D6',
        ember: '#B85A4A',
        hairline: 'rgba(180, 198, 232, 0.1)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        widest2: '0.22em',
      },
    },
  },
  plugins: [],
};
