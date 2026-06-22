/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#E8F3FF",
          100: "#B9D8FF",
          200: "#8ABDFF",
          300: "#5BA2FF",
          400: "#2C87FF",
          500: "#165DFF",
          600: "#0E42CC",
          700: "#0A2E99",
          800: "#061F66",
          900: "#030F33",
        },
        success: {
          50: "#E8FFEE",
          100: "#B8F5C4",
          200: "#8AEB9E",
          300: "#5CE178",
          400: "#2ED752",
          500: "#00B42A",
          600: "#008C20",
          700: "#006617",
          800: "#00400F",
          900: "#001A06",
        },
        warning: {
          50: "#FFF5E8",
          100: "#FFE0B8",
          200: "#FFCB8A",
          300: "#FFB65C",
          400: "#FFA12E",
          500: "#FF7D00",
          600: "#CC6500",
          700: "#994C00",
          800: "#663300",
          900: "#331900",
        },
        danger: {
          50: "#FFECE8",
          100: "#FFC8B8",
          200: "#FFA58A",
          300: "#FF815C",
          400: "#FF5E2E",
          500: "#F53F3F",
          600: "#CC3232",
          700: "#992626",
          800: "#661919",
          900: "#330D0D",
        },
        neutral: {
          50: "#F7F8FA",
          100: "#E5E6EB",
          200: "#C9CDD4",
          300: "#86909C",
          400: "#4E5969",
          500: "#272E3B",
          600: "#1D2129",
          700: "#000000",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'breathe': 'breathe 2s ease-in-out infinite',
        'count-up': 'countUp 1s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        breathe: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        countUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
