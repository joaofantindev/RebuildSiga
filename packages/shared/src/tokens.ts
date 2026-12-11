/** Design tokens — fonte única para Astro e componentes. @sdd SPEC-005 */
export const tokens = {
  color: {
    primary: '#C94A4A',
    primaryDark: '#A83A3A',
    primarySoft: '#F9EAEA',
    surface: '#FFFFFF',
    surfaceAlt: '#FBF6F6',
    background: '#FAF7F7',
    border: '#E8DCDC',
    text: '#1A1A1A',
    textMuted: '#6A6464',
    success: '#5E8C6B',
    successSoft: '#EEF6F0',
    warning: '#C89A5B',
    warningSoft: '#FBF5EC',
    danger: '#C94A4A',
    dangerSoft: '#FBECEC',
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
    sm: '6px',
    md: '12px',
    lg: '18px',
    pill: '999px',
  },
  font: {
    family: '"Plus Jakarta Sans", "DM Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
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
