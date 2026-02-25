/** @type {import('tailwindcss').Config} */
export default {
    content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
    theme: {
        extend: {
            colors: {
                // Colores corporativos REVISEO
                primary: '#2A6B6B', // Teal oscuro - fondo principal
                secondary: '#E0E0E0', // Gris claro para texto secundario
                accent: {
                    DEFAULT: '#9ACD32', // Verde lima - "seo" en logo
                    hover: '#7CB02A',
                    glow: 'rgba(154, 205, 50, 0.5)'
                },
                teal: {
                    DEFAULT: '#2FB8A8', // Turquesa - acentos
                    light: '#3DD4C0',
                    dark: '#259A8C'
                },
                surface: '#245656', // Teal medio
                dark: '#1E4D4D', // Teal más oscuro
                glass: 'rgba(255, 255, 255, 0.08)',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            animation: {
                // Animaciones existentes
                'spotlight': 'spotlight 2s ease .75s 1 forwards',
                'meteor': 'meteor 5s linear infinite',
                'shimmer': 'shimmer 2s linear infinite',
                'scroll': 'scroll 40s linear infinite',
                // Nuevas animaciones
                'fade-in': 'fadeIn 0.8s ease-out forwards',
                'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
                'fade-in-down': 'fadeInDown 0.8s ease-out forwards',
                'fade-in-left': 'fadeInLeft 0.8s ease-out forwards',
                'fade-in-right': 'fadeInRight 0.8s ease-out forwards',
                'scale-in': 'scaleIn 0.6s ease-out forwards',
                'slide-up': 'slideUp 0.6s ease-out forwards',
                'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
                'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
                'float': 'float 3s ease-in-out infinite',
                'spin-slow': 'spin 8s linear infinite',
                'wiggle': 'wiggle 1s ease-in-out infinite',
                'gradient-shift': 'gradientShift 8s ease infinite',
                'text-shimmer': 'textShimmer 3s ease-in-out infinite',
            },
            keyframes: {
                spotlight: {
                    '0%': { opacity: 0, transform: 'translate(-72%, -62%) scale(0.5)' },
                    '100%': { opacity: 1, transform: 'translate(-50%,-40%) scale(1)' },
                },
                meteor: {
                    '0%': { transform: 'rotate(215deg) translateX(0)', opacity: 1 },
                    '70%': { opacity: 1 },
                    '100%': { transform: 'rotate(215deg) translateX(-500px)', opacity: 0 },
                },
                shimmer: {
                    from: { backgroundPosition: '0 0' },
                    to: { backgroundPosition: '-200% 0' },
                },
                scroll: {
                    to: { transform: 'translate(calc(-50% - 0.5rem))' },
                },
                fadeIn: {
                    '0%': { opacity: 0 },
                    '100%': { opacity: 1 },
                },
                fadeInUp: {
                    '0%': { opacity: 0, transform: 'translateY(30px)' },
                    '100%': { opacity: 1, transform: 'translateY(0)' },
                },
                fadeInDown: {
                    '0%': { opacity: 0, transform: 'translateY(-30px)' },
                    '100%': { opacity: 1, transform: 'translateY(0)' },
                },
                fadeInLeft: {
                    '0%': { opacity: 0, transform: 'translateX(-30px)' },
                    '100%': { opacity: 1, transform: 'translateX(0)' },
                },
                fadeInRight: {
                    '0%': { opacity: 0, transform: 'translateX(30px)' },
                    '100%': { opacity: 1, transform: 'translateX(0)' },
                },
                scaleIn: {
                    '0%': { opacity: 0, transform: 'scale(0.9)' },
                    '100%': { opacity: 1, transform: 'scale(1)' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(100%)' },
                    '100%': { transform: 'translateY(0)' },
                },
                bounceSoft: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                pulseGlow: {
                    '0%, 100%': { opacity: 1, boxShadow: '0 0 20px rgba(154, 205, 50, 0.3)' },
                    '50%': { opacity: 0.8, boxShadow: '0 0 40px rgba(154, 205, 50, 0.6)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                wiggle: {
                    '0%, 100%': { transform: 'rotate(-3deg)' },
                    '50%': { transform: 'rotate(3deg)' },
                },
                gradientShift: {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
                textShimmer: {
                    '0%': { backgroundPosition: '-200% center' },
                    '100%': { backgroundPosition: '200% center' },
                },
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
            }
        },
    },
    plugins: [],
}
