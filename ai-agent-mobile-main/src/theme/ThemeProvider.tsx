import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type ThemeColors } from './tokens';

export type Theme = {
  colors: ThemeColors;
  isDark: boolean;
};

type ThemeContextValue = Theme & {
  setColorScheme: (scheme: 'light' | 'dark' | 'system') => Promise<void>;
  colorScheme: 'light' | 'dark' | 'system';
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const value = useMemo<ThemeContextValue>(() => {
    const isDark = systemScheme === 'dark';
    return {
      colors: isDark ? darkColors : lightColors,
      isDark,
      colorScheme: 'system',
      setColorScheme: async () => {
        // The app follows the device appearance. A manual override would need
        // its own storage entry; the device setting is the only source of truth.
      },
    };
  }, [systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside a ThemeProvider');
  return theme;
}
