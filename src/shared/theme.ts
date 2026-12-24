import { useColorScheme } from 'react-native';

export type DialogTheme = 'light' | 'dark';

export interface DialogColors {
  card: string;
  text: string;
  muted: string;
  soft: string;
  line: string;
  accent: string;
  danger: string;
}

/** Common look options of every host */
export interface DialogLookProps {
  /** Default: follows the system */
  theme?: DialogTheme;
  /** Main button and highlights. Default: '#2563eb' */
  accentColor?: string;
  /** Destructive actions. Default: '#dc2626' */
  dangerColor?: string;
}

export function useDialogColors({ theme, accentColor, dangerColor }: DialogLookProps): DialogColors {
  const scheme = useColorScheme();
  const dark = (theme ?? scheme) === 'dark';
  return {
    card: dark ? '#1c1c1e' : '#ffffff',
    text: dark ? '#f5f5f7' : '#111111',
    muted: dark ? '#a1a1aa' : '#6b7280',
    soft: dark ? '#2c2c2e' : '#f1f1f4',
    line: dark ? '#38383a' : '#ececef',
    accent: accentColor ?? '#2563eb',
    danger: dangerColor ?? '#dc2626',
  };
}
