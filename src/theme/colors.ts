import { useColorScheme } from 'react-native';
import { LIGHT_M3_PALETTE, DARK_M3_PALETTE, type M3Colors } from './tokens';

export interface UseM3ColorsOptions {
  colorScheme?: 'light' | 'dark' | null;
  seedColor?: string;
}

/**
 * Returns the current Material 3 color palette.
 * Automatically adapts to light/dark mode with tokens defined in DESIGN.md.
 */
export function useM3Colors(options?: UseM3ColorsOptions): M3Colors {
  const systemScheme = useColorScheme();
  const isDark = (options?.colorScheme ?? systemScheme) === 'dark';
  return isDark ? DARK_M3_PALETTE : LIGHT_M3_PALETTE;
}

/**
 * Static synchronous getter for M3 colors. Safe across platforms.
 */
export function getM3Colors(options?: { scheme?: 'light' | 'dark'; seedColor?: string }): M3Colors {
  return options?.scheme === 'dark' ? DARK_M3_PALETTE : LIGHT_M3_PALETTE;
}

export const useMaterialColors = useM3Colors;
export const getMaterialColors = getM3Colors;

export * from './tokens';
