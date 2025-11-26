module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        polaris: {
          50: '#f3fbff',
          100: '#e6f7ff',
          500: '#00d0ff',
          700: '#0078b8',
          900: '#001022'
        },
        neon: '#00F0FF'
      },
      fontFamily: {
        futuristic: ['Orbitron', 'ui-sans-serif', 'system-ui']
      },
      boxShadow: {
        'glow-md': '0 10px 30px rgba(0,208,255,0.12)',
      }
    }
  },
  plugins: []
}
