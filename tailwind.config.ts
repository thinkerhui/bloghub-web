import type { Config } from 'tailwindcss'
import { tokens } from './src/design/tokens'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    './node_modules/@fontsource/**/*.css',
    './node_modules/@fontsource-variable/**/*.css',
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--bg-paper)',
        surface: 'var(--bg-surface)',
        hover: 'var(--bg-hover)',
        text: 'var(--text-primary)',
        meta: 'var(--text-meta)',
        amber: 'var(--accent-amber)',
        red: 'var(--accent-red)',
        teal: 'var(--accent-teal)',
        'border-soft': 'var(--border-soft)',
        'border-strong': 'var(--border-strong)',
      },
      fontFamily: {
        serif: tokens.fontFamily.serif.split(', '),
        sans: tokens.fontFamily.sans.split(', '),
        mono: tokens.fontFamily.mono.split(', '),
      },
      fontSize: {
        h1: [tokens.fontSize.h1.desktop, { lineHeight: '1.2', fontWeight: '600' }],
        h2: [tokens.fontSize.h2.desktop, { lineHeight: '1.3', fontWeight: '600' }],
        body: [tokens.fontSize.body.desktop, { lineHeight: '1.5', fontWeight: '400' }],
        meta: [tokens.fontSize.meta.desktop, { lineHeight: '1.4', fontWeight: '400' }],
        button: [tokens.fontSize.button.desktop, { lineHeight: '1', fontWeight: '500' }],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
      },
      spacing: {
        1: tokens.space[1],
        2: tokens.space[2],
        3: tokens.space[3],
        4: tokens.space[4],
        5: tokens.space[5],
        6: tokens.space[6],
      },
      transitionTimingFunction: {
        standard: tokens.motion.ease,
      },
      transitionDuration: {
        fast: tokens.motion.fast,
        page: tokens.motion.page,
      },
      maxWidth: {
        container: '1400px',
        prose: '680px',
      },
      animation: {
        // 按设计指南 §8：极慢脉冲 1.5s 周期
        'pulse-slow': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        // 页面切换淡入（指南 §5.3）
        'fade-in': 'fade-in 250ms cubic-bezier(0.2, 0.9, 0.4, 1.1) both',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      screens: {
        // 0 - 767  : 手机（默认）
        // 768 - 1023: 平板
        // 1024+     : 桌面
        tablet: '768px',
        desktop: '1024px',
      },
    },
  },
  plugins: [],
}

export default config
