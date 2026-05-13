/** Tailwind config exposing CSS variables as theme tokens */
module.exports = {
  content: ["./app/**/*.{ts,tsx,js,jsx}", "./components/**/*.{ts,tsx,js,jsx}", "./pages/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: 'var(--color-brand-500)',
        accent: 'var(--color-accent-500)',
        'bg-base': 'var(--color-bg-base)',
        'surface': 'var(--color-surface)',
        'text-primary': 'var(--color-text-primary)',
        danger: 'var(--color-danger-500)'
      },

      borderRadius: {
        'base': 'var(--radius-base)',
        'button': 'var(--radius-button)'
      }
    }
  },
  plugins: []
};