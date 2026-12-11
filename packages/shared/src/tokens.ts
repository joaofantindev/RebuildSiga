/** Design tokens — fonte única para Astro e componentes. @sdd SPEC-005 */
export const tokens = {
  color: {
    primary: '#C45C5C',
    primaryDark: '#A94444',
    primarySoft: '#F8EDED',
    surface: '#FFFFFF',
    surfaceAlt: '#FBF7F6',
    background: '#FAF7F6',
    border: '#EADDDD',
    text: '#1A1A1A',
    textMuted: '#6B6464',
    success: '#6A9A78',
    successSoft: '#EFF6F1',
    warning: '#D2A86A',
    warningSoft: '#FBF6EE',
    danger: '#C45C5C',
    dangerSoft: '#FBEFEE',
    ink: '#141414',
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
    lg: '18px',
    pill: '999px',
  },
  font: {
    family: '"Plus Jakarta Sans", "DM Sans", "Nunito Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    sizes: {
      sm: '0.875rem',
      base: '1rem',
      lg: '1.25rem',
      xl: '1.75rem',
      xxl: '2.25rem',
    },
  },
  shadow: {
    sm: '0 2px 6px rgba(26, 26, 26, 0.04), 0 1px 2px rgba(26, 26, 26, 0.03)',
    md: '0 10px 28px rgba(26, 26, 26, 0.07)',
  },
} as const;

export type Tokens = typeof tokens;
