/** @type {import('tailwindcss').Config} */
module.exports = {
  // Preflight desactive pour cohabiter avec Ant Design (evite les conflits de reset CSS)
  corePlugins: { preflight: false },
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // ── Tokens semantiques (pilotes par variables CSS -> clair/sombre) ──
        canvas: 'var(--canvas)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        line: 'var(--line)',
        content: 'var(--content)',
        muted: 'var(--muted)',
        faint: 'var(--faint)',

        // ── Bordeaux EPCCI (le "CCI" du logo) — couleur primaire ──
        brand: {
          50: '#fdf2f4',
          100: '#fbe4e8',
          200: '#f6c9d2',
          300: '#eda0b0',
          400: '#e06b84',
          500: '#cd3f5e',
          600: '#b02648',
          700: '#8a1c30', // base logo
          800: '#761a2c',
          900: '#5e1626',
        },
        // Gris anthracite (le "EP" du logo)
        ink: {
          50: '#f6f6f7',
          100: '#e7e7e9',
          200: '#d1d1d5',
          300: '#acacb3',
          400: '#80808a',
          500: '#65656f',
          600: '#4f4f57',
          700: '#42424a', // base logo
          800: '#2b2b31',
          900: '#1c1c20',
        },
        // Accents (barre du logo / couleurs Cote d'Ivoire)
        ci: {
          green: '#3f9c35',
          orange: '#ef8218',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        card: 'var(--shadow-card)',
        stat: 'var(--shadow-stat)',
        pill: 'var(--shadow-pill)',
        glow: '0 12px 34px -8px rgba(138,28,48,0.45)',
      },
      borderRadius: {
        '4xl': '1.75rem',
        '5xl': '2.25rem',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #5e1626 0%, #8a1c30 45%, #b02648 100%)',
        'brand-radial': 'radial-gradient(circle at 30% 20%, rgba(176,38,72,0.55), transparent 60%)',
        mesh: 'radial-gradient(at 0% 0%, rgba(138,28,48,0.14) 0px, transparent 55%), radial-gradient(at 100% 0%, rgba(239,130,24,0.10) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(63,156,53,0.08) 0px, transparent 50%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pop: {
          '0%': { transform: 'scale(0)' },
          '70%': { transform: 'scale(1.12)' },
          '100%': { transform: 'scale(1)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 0.5s ease both',
        pop: 'pop 0.45s cubic-bezier(0.22,1,0.36,1)',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
