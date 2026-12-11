/** Design tokens — fonte única para Astro e componentes. @sdd SPEC-005 */
export const tokens = {
  color: {
    primary: '#E07A7A',
    primaryDark: '#CC6666',
    primarySoft: '#3A2628',
    surface: '#1E1E1E',
    surfaceAlt: '#252525',
    background: '#121212',
    border: '#3A3333',
    text: '#F2ECEC',
    textMuted: '#B8AEAE',
    success: '#81B29A',
    successSoft: '#1F2D27',
    warning: '#E6C38A',
    warningSoft: '#2E2A22',
    danger: '#E07A7A',
    dangerSoft: '#3A2628',
    ink: '#FFFFFF',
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
    sm: '8px',
    md: '12px',
    lg: '16px',
    pill: '999px',
  },
  font: {
    family: '"Roboto", "Noto Sans", system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
    sizes: {
      sm: '0.875rem',
      base: '1rem',
      lg: '1.25rem',
      xl: '1.75rem',
      xxl: '2.25rem',
    },
  },
  shadow: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.3)',
    md: '0 6px 18px rgba(0, 0, 0, 0.38)',
  },
} as const;

export type Tokens = typeof tokens;
