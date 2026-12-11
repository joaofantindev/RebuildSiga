/** Design tokens — fonte única para Astro e componentes. @sdd SPEC-005 */
export const tokens = {
  color: {
    primary: '#0B5FFF',
    primaryDark: '#0043C8',
    primarySoft: '#E8F1FF',
    surface: '#FFFFFF',
    surfaceAlt: '#F0F4FA',
    background: '#F5F7FB',
    border: '#D9E2F0',
    text: '#1B1F2A',
    textMuted: '#5B6478',
    success: '#1B8F5A',
    successSoft: '#E8F7F1',
    warning: '#B46800',
    warningSoft: '#FFF6E5',
    danger: '#C62828',
    dangerSoft: '#FDECEC',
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
    sm: '4px',
    md: '8px',
    lg: '12px',
    pill: '999px',
  },
  font: {
    family: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
    sizes: {
      sm: '0.875rem',
      base: '1rem',
      lg: '1.25rem',
      xl: '1.75rem',
      xxl: '2.25rem',
    },
  },
  shadow: {
    sm: '0 1px 2px rgba(27, 31, 42, 0.06), 0 1px 3px rgba(27, 31, 42, 0.08)',
    md: '0 8px 24px rgba(27, 31, 42, 0.08)',
  },
} as const;

export type Tokens = typeof tokens;
