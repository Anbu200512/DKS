/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#FFFFFF',
        ink: '#222222',
        muted: '#777777',
        accent: '#D4AF37',
        surface: '#FBF6EE',
        line: '#EAEAEA',
        admin: {
          bg: '#F8F9FA',
          sidebar: '#FFFFFF',
          card: '#FFFFFF',
          gold: '#FFD700',
          darkgold: '#B8860B',
          lightgold: '#FFF8DC',
          text: '#222222',
          muted: '#777777',
          border: '#EEEEEE',
          success: '#16A34A',
          warning: '#F59E0B',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px rgba(34, 34, 34, 0.06)',
        card: '0 8px 24px rgba(34, 34, 34, 0.05)',
        admin: '0 1px 3px rgba(0,0,0,0.04)',
      },
      borderRadius: {
        premium: '1rem',
      },
      backgroundImage: {
        'hero-glow': 'radial-gradient(circle at top right, rgba(212, 175, 55,0.28), transparent 45%)',
      },
    },
  },
  plugins: [],
};

