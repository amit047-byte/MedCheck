/** @type {import('tailwindcss').Config} */

function colorWithAlpha(varName, hexFallback) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `color-mix(in oklab, var(${varName}, ${hexFallback}) calc(${opacityValue} * 100%), transparent)`;
    }
    return `var(${varName}, ${hexFallback})`;
  };
}

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: colorWithAlpha('--background', '#fdf8f3'),
        foreground: colorWithAlpha('--foreground', '#003636'),
        card: {
          DEFAULT: colorWithAlpha('--card', '#fffdfb'),
          foreground: colorWithAlpha('--card-foreground', '#003636'),
        },
        popover: {
          DEFAULT: colorWithAlpha('--popover', '#fffdfb'),
          foreground: colorWithAlpha('--popover-foreground', '#003636'),
        },
        primary: {
          DEFAULT: colorWithAlpha('--primary', '#00544d'),
          foreground: colorWithAlpha('--primary-foreground', '#fdfaf4'),
        },
        secondary: {
          DEFAULT: colorWithAlpha('--secondary', '#f4ede4'),
          foreground: colorWithAlpha('--secondary-foreground', '#003b3b'),
        },
        muted: {
          DEFAULT: colorWithAlpha('--muted', '#f5efe7'),
          foreground: colorWithAlpha('--muted-foreground', '#4b5f63'),
        },
        accent: {
          DEFAULT: colorWithAlpha('--accent', '#caf2e6'),
          foreground: colorWithAlpha('--accent-foreground', '#004942'),
        },
        destructive: {
          DEFAULT: colorWithAlpha('--destructive', '#c53829'),
          foreground: colorWithAlpha('--destructive-foreground', '#fdfaf4'),
        },
        border: colorWithAlpha('--border', '#e9e2d9'),
        input: colorWithAlpha('--input', '#e4ddd3'),
        ring: colorWithAlpha('--ring', '#2e8178'),
        panel: {
          DEFAULT: colorWithAlpha('--panel', '#f4f0eb'),
          strong: colorWithAlpha('--panel-strong', '#eee9e1'),
        },
        mint: {
          DEFAULT: colorWithAlpha('--mint', '#bef0e1'),
          foreground: colorWithAlpha('--mint-foreground', '#004c45'),
        },
        coral: {
          DEFAULT: colorWithAlpha('--coral', '#ec663b'),
          foreground: colorWithAlpha('--coral-foreground', '#fffbf8'),
          soft: colorWithAlpha('--coral-soft', '#ffe7dd'),
        },
        danger: {
          DEFAULT: colorWithAlpha('--danger', '#ba3728'),
          soft: colorWithAlpha('--danger-soft', '#ffe9e6'),
        },
        success: {
          DEFAULT: colorWithAlpha('--success', '#228f61'),
          soft: colorWithAlpha('--success-soft', '#d9f7e5'),
        },
        warning: {
          DEFAULT: colorWithAlpha('--warning', '#d37812'),
          soft: colorWithAlpha('--warning-soft', '#fff0d4'),
        },
        ink: {
          DEFAULT: colorWithAlpha('--ink', '#00544d'),
          foreground: colorWithAlpha('--ink-foreground', '#eff8f2'),
        },
        // Backward compatibility
        brand: {
          50: '#F0FDF8',
          100: '#DDF5EA',
          200: '#B6E8D3',
          300: '#7CD1B2',
          400: '#20A88A',
          500: '#087F5B',
          600: '#075E4B',
          700: '#06493B',
          800: '#05392F',
          900: '#042D25',
        },
        med: {
          bg: '#fdf8f3',
          surface: '#fffdfb',
          text: '#003636',
          secondary: '#4b5f63',
          muted: '#8C9E96',
          border: '#e9e2d9',
          borderLight: '#EDF3F0',
          warning: '#d37812',
          warningBg: '#FFFBEB',
          warningBorder: '#FDE68A',
          critical: '#ba3728',
          criticalBg: '#FEF2F2',
          criticalBorder: '#FECACA',
          success: '#228f61',
          successBg: '#d9f7e5',
          successBorder: '#BBF7D0',
          teal: '#00544d',
          mint: '#bef0e1',
        }
      },
      fontFamily: {
        sans: ['Figtree', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        display: ['Lexend', 'Figtree', 'system-ui', 'sans-serif'],
        mono: ['Lexend', 'JetBrains Mono', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'soft': 'var(--shadow-soft-value, 0 1px 2px rgba(0, 54, 54, 0.04), 0 8px 24px -12px rgba(0, 54, 54, 0.1))',
        'float': 'var(--shadow-float-value, 0 2px 6px rgba(0, 54, 54, 0.05), 0 20px 40px -20px rgba(0, 54, 54, 0.2))',
        'coral': 'var(--shadow-coral-value, 0 10px 24px -10px rgba(236, 102, 59, 0.55))',
        'card': '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
        'elevated': '0 4px 14px 0 rgba(0, 84, 77, 0.08)',
        'modal': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius, 0.875rem)',
        lg: 'var(--radius, 0.875rem)',
        md: 'calc(var(--radius, 0.875rem) - 2px)',
        sm: 'calc(var(--radius, 0.875rem) - 4px)',
      }
    },
  },
  plugins: [],
}
