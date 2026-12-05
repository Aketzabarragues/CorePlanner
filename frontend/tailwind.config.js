import defaultTheme from 'tailwindcss/defaultTheme'
import tailwindcssAnimate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        /* Estado: fondo, texto, borde, punto. Semantica de dominio: no tienen
           equivalente en shadcn, asi que conservan su nombre en espanol y su
           token propio. */
        'ok-fondo': 'rgb(var(--cp-ok-fondo) / <alpha-value>)',
        'ok-texto': 'rgb(var(--cp-ok-texto) / <alpha-value>)',
        'ok-borde': 'rgb(var(--cp-ok-borde) / <alpha-value>)',
        'ok-punto': 'rgb(var(--cp-ok-punto) / <alpha-value>)',
        'aviso-fondo': 'rgb(var(--cp-aviso-fondo) / <alpha-value>)',
        'aviso-texto': 'rgb(var(--cp-aviso-texto) / <alpha-value>)',
        'aviso-borde': 'rgb(var(--cp-aviso-borde) / <alpha-value>)',
        'aviso-punto': 'rgb(var(--cp-aviso-punto) / <alpha-value>)',
        'peligro-fondo': 'rgb(var(--cp-peligro-fondo) / <alpha-value>)',
        'peligro-texto': 'rgb(var(--cp-peligro-texto) / <alpha-value>)',
        'peligro-borde': 'rgb(var(--cp-peligro-borde) / <alpha-value>)',
        'peligro-punto': 'rgb(var(--cp-peligro-punto) / <alpha-value>)',
        'info-fondo': 'rgb(var(--cp-info-fondo) / <alpha-value>)',
        'info-texto': 'rgb(var(--cp-info-texto) / <alpha-value>)',
        'info-borde': 'rgb(var(--cp-info-borde) / <alpha-value>)',
        'info-punto': 'rgb(var(--cp-info-punto) / <alpha-value>)',
        'neutro-fondo': 'rgb(var(--cp-neutro-fondo) / <alpha-value>)',
        'neutro-texto': 'rgb(var(--cp-neutro-texto) / <alpha-value>)',
        'neutro-borde': 'rgb(var(--cp-neutro-borde) / <alpha-value>)',
        'neutro-punto': 'rgb(var(--cp-neutro-punto) / <alpha-value>)',
        /* Carga: fondo, texto, barra y borde de cada estado de la celda */
        'carga-vacio-fondo': 'rgb(var(--cp-carga-vacio-fondo) / <alpha-value>)',
        'carga-vacio-texto': 'rgb(var(--cp-carga-vacio-texto) / <alpha-value>)',
        'carga-vacio-barra': 'rgb(var(--cp-carga-vacio-barra) / <alpha-value>)',
        'carga-vacio-borde': 'rgb(var(--cp-carga-vacio-borde) / <alpha-value>)',
        'carga-capacidad-desconocida-fondo': 'rgb(var(--cp-carga-capacidad-desconocida-fondo) / <alpha-value>)',
        'carga-capacidad-desconocida-texto': 'rgb(var(--cp-carga-capacidad-desconocida-texto) / <alpha-value>)',
        'carga-capacidad-desconocida-barra': 'rgb(var(--cp-carga-capacidad-desconocida-barra) / <alpha-value>)',
        'carga-capacidad-desconocida-borde': 'rgb(var(--cp-carga-capacidad-desconocida-borde) / <alpha-value>)',
        'carga-libre-fondo': 'rgb(var(--cp-carga-libre-fondo) / <alpha-value>)',
        'carga-libre-texto': 'rgb(var(--cp-carga-libre-texto) / <alpha-value>)',
        'carga-libre-barra': 'rgb(var(--cp-carga-libre-barra) / <alpha-value>)',
        'carga-libre-borde': 'rgb(var(--cp-carga-libre-borde) / <alpha-value>)',
        'carga-media-fondo': 'rgb(var(--cp-carga-media-fondo) / <alpha-value>)',
        'carga-media-texto': 'rgb(var(--cp-carga-media-texto) / <alpha-value>)',
        'carga-media-barra': 'rgb(var(--cp-carga-media-barra) / <alpha-value>)',
        'carga-media-borde': 'rgb(var(--cp-carga-media-borde) / <alpha-value>)',
        'carga-optimo-fondo': 'rgb(var(--cp-carga-optimo-fondo) / <alpha-value>)',
        'carga-optimo-texto': 'rgb(var(--cp-carga-optimo-texto) / <alpha-value>)',
        'carga-optimo-barra': 'rgb(var(--cp-carga-optimo-barra) / <alpha-value>)',
        'carga-optimo-borde': 'rgb(var(--cp-carga-optimo-borde) / <alpha-value>)',
        'carga-sobrecarga-leve-fondo': 'rgb(var(--cp-carga-sobrecarga-leve-fondo) / <alpha-value>)',
        'carga-sobrecarga-leve-texto': 'rgb(var(--cp-carga-sobrecarga-leve-texto) / <alpha-value>)',
        'carga-sobrecarga-leve-barra': 'rgb(var(--cp-carga-sobrecarga-leve-barra) / <alpha-value>)',
        'carga-sobrecarga-leve-borde': 'rgb(var(--cp-carga-sobrecarga-leve-borde) / <alpha-value>)',
        'carga-sobrecarga-alta-fondo': 'rgb(var(--cp-carga-sobrecarga-alta-fondo) / <alpha-value>)',
        'carga-sobrecarga-alta-texto': 'rgb(var(--cp-carga-sobrecarga-alta-texto) / <alpha-value>)',
        'carga-sobrecarga-alta-barra': 'rgb(var(--cp-carga-sobrecarga-alta-barra) / <alpha-value>)',
        'carga-sobrecarga-alta-borde': 'rgb(var(--cp-carga-sobrecarga-alta-borde) / <alpha-value>)',
        /* shadcn-vue: nombres en ingles que espera el CLI. Apuntan a los mismos
           tokens --cp-*; no duplican ni renombran la paleta existente. */
        background: 'rgb(var(--cp-lienzo) / <alpha-value>)',
        foreground: 'rgb(var(--cp-texto) / <alpha-value>)',
        card: {
          DEFAULT: 'rgb(var(--cp-tarjeta) / <alpha-value>)',
          foreground: 'rgb(var(--cp-texto) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'rgb(var(--cp-tarjeta) / <alpha-value>)',
          foreground: 'rgb(var(--cp-texto) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--cp-primario) / <alpha-value>)',
          foreground: 'rgb(var(--cp-sobre-primario) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--cp-tarjeta-suave) / <alpha-value>)',
          foreground: 'rgb(var(--cp-texto) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--cp-tarjeta-suave) / <alpha-value>)',
          foreground: 'rgb(var(--cp-texto-suave) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--cp-primario-suave) / <alpha-value>)',
          foreground: 'rgb(var(--cp-texto-marca) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'rgb(var(--cp-peligro-punto) / <alpha-value>)',
          foreground: 'rgb(var(--cp-sobre-primario) / <alpha-value>)',
        },
        border: 'rgb(var(--cp-borde) / <alpha-value>)',
        input: 'rgb(var(--cp-borde-fuerte) / <alpha-value>)',
        ring: 'rgb(var(--cp-foco) / <alpha-value>)',
        sidebar: {
          DEFAULT: 'rgb(var(--cp-lateral-fondo) / <alpha-value>)',
          foreground: 'rgb(var(--cp-lateral-texto) / <alpha-value>)',
          primary: 'rgb(var(--cp-primario) / <alpha-value>)',
          'primary-foreground': 'rgb(var(--cp-sobre-primario) / <alpha-value>)',
          accent: 'rgb(var(--cp-lateral-activo-fondo) / <alpha-value>)',
          'accent-foreground': 'rgb(var(--cp-lateral-activo-texto) / <alpha-value>)',
          border: 'rgb(var(--cp-lateral-borde) / <alpha-value>)',
          ring: 'rgb(var(--cp-foco) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['var(--cp-fuente-sans)', ...defaultTheme.fontFamily.sans],
        mono: ['var(--cp-fuente-mono)', 'monospace'],
      },
      borderRadius: {
        /* shadcn-vue: lg/md/sm en el radio de control. */
        DEFAULT: 'var(--cp-radio-control)',
        lg: 'var(--cp-radio-control)',
        md: 'calc(var(--cp-radio-control) - 2px)',
        sm: 'calc(var(--cp-radio-control) - 4px)',
        full: '9999px',
      },
      boxShadow: {
        /* shadcn-vue: las sombras propias del proyecto ya no tienen uso. */
        sm: '0 1px 2px 0 rgb(24 24 27 / 0.05)',
        DEFAULT: '0 1px 3px 0 rgb(24 24 27 / 0.10), 0 1px 2px -1px rgb(24 24 27 / 0.10)',
        md: '0 4px 6px -1px rgb(24 24 27 / 0.10), 0 2px 4px -2px rgb(24 24 27 / 0.10)',
        lg: '0 10px 15px -3px rgb(24 24 27 / 0.10), 0 4px 6px -4px rgb(24 24 27 / 0.10)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
}
