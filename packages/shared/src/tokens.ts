/** Design tokens — fonte única para Astro e componentes. @sdd SPEC-005 */
export const tokens = {
  color: {
    primary: '#2f81f7',
    primaryDark: '#1f6feb',
    primarySoft: '#1a2f45',
    surface: '#161b22',
    surfaceAlt: '#1c2128',
    background: '#0d1117',
    border: '#30363d',
    text: '#e6edf3',
    textMuted: '#848d97',
    success: '#3fb950',
    successSoft: '#1a2e22',
    warning: '#d29922',
    warningSoft: '#2e2a1f',
    danger: '#f85149',
    dangerSoft: '#3d1f20',
    ink: '#ffffff',
  },
  space: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },
  radius: {
    sm: '6px',
    md: '6px',
    lg: '6px',
    pill: '999px',
  },
  font: {
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
    sizes: {
      sm: '0.75rem',
      base: '0.875rem',
      lg: '1rem',
      xl: '1.25rem',
      xxl: '1.5rem',
    },
  },
  shadow: {
    sm: '0 1px 0 rgba(27, 31, 36, 0.04)',
    md: '0 3px 6px rgba(0, 0, 0, 0.3)',
  },
} as const;

export type Tokens = typeof tokens;
