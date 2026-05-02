/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
          light: '#818cf8',
        },
        secondary: '#8b5cf6',
        surface: {
          DEFAULT: '#ffffff',
          secondary: '#f9fafb',
          dark: '#1e1e2e',
        },
        text: {
          DEFAULT: '#1f2937',
          muted: '#6b7280',
          inverse: '#f9fafb',
        },
        border: {
          DEFAULT: '#e5e7eb',
          dark: '#374151',
        },
        sidebar: {
          light: '#f3f4f6',
          dark: '#1f2937',
        },
        selected: {
          light: '#e0e7ff',
          dark: '#312e81',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'card': '0 4px 12px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        'DEFAULT': '6px',
      },
    },
  },
  plugins: [],
}