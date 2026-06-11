/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          deep:    '#020203',
          base:    '#050506',
          elevated:'#0a0a0c',
        },
        surface: 'rgba(255,255,255,0.05)',
        fg: {
          DEFAULT: '#EDEDEF',
          muted:   '#8A8F98',
          subtle:  'rgba(255,255,255,0.60)',
        },
        accent: {
          DEFAULT: '#5E6AD2',
          bright:  '#6872D9',
          glow:    'rgba(94,106,210,0.30)',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          hover:   'rgba(255,255,255,0.10)',
          accent:  'rgba(94,106,210,0.30)',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        '2xl': '16px',
        'xl':  '12px',
        'lg':  '8px',
      },
      animation: {
        'float-slow': 'float 10s ease-in-out infinite',
        'float-mid':  'float 8s ease-in-out infinite 2s',
        'float-fast': 'float 9s ease-in-out infinite 4s',
        'pulse-slow': 'pulse 4s ease-in-out infinite',
        'shimmer':    'shimmer 3s linear infinite',
        'fade-up':    'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%':     { transform: 'translateY(-20px) rotate(1deg)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '200% center' },
          '100%': { backgroundPosition: '-200% center' },
        },
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        'card':       '0 0 0 1px rgba(255,255,255,0.06), 0 2px 20px rgba(0,0,0,0.4), 0 0 40px rgba(0,0,0,0.2)',
        'card-hover': '0 0 0 1px rgba(255,255,255,0.10), 0 8px 40px rgba(0,0,0,0.5), 0 0 80px rgba(94,106,210,0.10)',
        'accent-glow':'0 0 0 1px rgba(94,106,210,0.5), 0 4px 12px rgba(94,106,210,0.3), inset 0 1px 0 0 rgba(255,255,255,0.2)',
        'inner-highlight': 'inset 0 1px 0 0 rgba(255,255,255,0.10)',
      },
    },
  },
  plugins: [],
}
