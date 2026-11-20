/** Design tokens — fonte única para Astro e componentes. @sdd SPEC-005 */
export const tokens = {
  color: {
    primary: '#0B5FFF',
    primaryDark: '#0043C8',
    surface: '#FFFFFF',
    background: '#F5F7FB',
    text: '#1B1F2A',
    textMuted: '#5B6478',
    success: '#1B8F5A',
    warning: '#B46800',
    danger: '#C62828',
  },
  space: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  radius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
  },
  font: {
    family: 'Inter, system-ui, sans-serif',
    sizes: {
      sm: '0.875rem',
      base: '1rem',
      lg: '1.25rem',
      xl: '1.75rem',
    },
  },
} as const;

export type Tokens = typeof tokens;
