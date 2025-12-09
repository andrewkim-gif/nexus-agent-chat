/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'var(--ara-chat-border)',
        background: 'var(--ara-chat-bg)',
        foreground: 'var(--ara-chat-text)',
        primary: {
          DEFAULT: 'var(--ara-chat-primary)',
          foreground: 'var(--ara-chat-primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--ara-chat-secondary)',
          foreground: 'var(--ara-chat-secondary-foreground)',
        },
        muted: {
          DEFAULT: 'var(--ara-chat-muted)',
          foreground: 'var(--ara-chat-muted-foreground)',
        },
        card: {
          DEFAULT: 'var(--ara-chat-card)',
          foreground: 'var(--ara-chat-card-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--ara-chat-destructive)',
          foreground: 'var(--ara-chat-destructive-foreground)',
        },
      },
      borderRadius: {
        lg: 'var(--ara-chat-radius)',
        md: 'calc(var(--ara-chat-radius) - 2px)',
        sm: 'calc(var(--ara-chat-radius) - 4px)',
      },
    },
  },
  plugins: [],
}

