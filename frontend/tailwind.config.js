/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#F7F8FC',
        surface: '#FFFFFF',
        textPrimary: '#172033',
        textSecondary: '#64748B',
        brand: {
          50: '#F0F0FF',
          100: '#E2E0FF',
          500: '#635BFF',
          600: '#4F46E5',
          700: '#4338CA',
        },
        tealAccent: {
          50: '#F0FDFA',
          500: '#0EA5A4',
          600: '#0D9488',
        },
        success: '#16A34A',
        warning: '#D97706',
        danger: '#DC2626',
        borderSubtle: '#E5E7EB',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
