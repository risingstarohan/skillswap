/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0F172A', 800: '#1E293B', 700: '#273449' },
        brand: { DEFAULT: '#4F46E5', dark: '#4338CA', light: '#EEF2FF' },
        accent: '#7C3AED',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 1px 3px rgba(15,23,42,.06), 0 1px 2px rgba(15,23,42,.04)',
        lift: '0 12px 28px rgba(79,70,229,.15)',
      },
      borderRadius: { xl2: '16px' },
    },
  },
  plugins: [],
};
