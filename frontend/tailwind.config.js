/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: '#07080D',
          surface: '#0F1119',
          raised: '#161927',
        },
        accent: {
          violet: '#7C6CFF',
          cyan: '#33E1ED',
          amber: '#FFB86B',
          coral: '#FF6B9D',
          mint: '#3DDC97',
        },
        ink: {
          DEFAULT: '#F4F5FA',
          muted: '#9498AC',
          faint: '#5B5F72',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'aurora-gradient':
          'radial-gradient(60% 60% at 20% 20%, rgba(124,108,255,0.35) 0%, transparent 60%), radial-gradient(50% 50% at 85% 30%, rgba(51,225,237,0.25) 0%, transparent 60%), radial-gradient(60% 60% at 50% 90%, rgba(255,107,157,0.18) 0%, transparent 60%)',
        'glass-sheen':
          'linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 100%)',
        'accent-gradient': 'linear-gradient(135deg, #7C6CFF 0%, #33E1ED 100%)',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0,0,0,0.45)',
        glow: '0 0 40px rgba(124,108,255,0.35)',
      },
      keyframes: {
        'wave-float': {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-14px) scale(1.03)' },
        },
        'liquid-morph': {
          '0%, 100%': { borderRadius: '42% 58% 65% 35% / 45% 45% 55% 55%' },
          '33%': { borderRadius: '65% 35% 40% 60% / 55% 65% 35% 45%' },
          '66%': { borderRadius: '35% 65% 55% 45% / 40% 35% 65% 60%' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.8' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'wave-float': 'wave-float 6s ease-in-out infinite',
        'wave-float-slow': 'wave-float 9s ease-in-out infinite',
        'liquid-morph': 'liquid-morph 8s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(0.2,0.6,0.4,1) infinite',
        'fade-up': 'fade-up 0.5s ease-out forwards',
      },
    },
  },
  plugins: [],
};
