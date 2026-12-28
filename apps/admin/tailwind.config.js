/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080A0D',
        slatebase: '#0E1217',
        surface: '#141921',
        mist: '#F2F1EC',
        pewter: '#8E96A0',
        tidal: '#9DB4C4',
        sea: '#5AA2A8',
        seadeep: '#2C6369',
        brass: '#C8A978',
        brassdeep: '#9E7F51',
        ember: '#B85A4A',
        hairline: 'rgba(242, 241, 236, 0.08)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
