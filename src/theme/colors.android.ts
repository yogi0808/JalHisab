import { useColorScheme } from 'react-native';
import {
  useMaterialColors as useComposeMaterialColors,
  getMaterialColors as getComposeMaterialColors,
} from '@expo/ui/jetpack-compose';
import { LIGHT_M3_PALETTE, DARK_M3_PALETTE, type M3Colors } from './tokens';

export interface UseM3ColorsOptions {
  colorScheme?: 'light' | 'dark' | null;
  seedColor?: string;
}

/**
 * Returns the current Material 3 color palette on Android.
 * Integrates dynamic system/wallpaper colors (Material You) via @expo/ui/jetpack-compose
 * with safe fallback to DESIGN.md palette tokens.
 */
export function useM3Colors(options?: UseM3ColorsOptions): M3Colors {
  const systemScheme = useColorScheme();
  const isDark = (options?.colorScheme ?? systemScheme) === 'dark';
  const fallback = isDark ? DARK_M3_PALETTE : LIGHT_M3_PALETTE;

  try {
    const dynamic = useComposeMaterialColors({
      colorScheme: options?.colorScheme ?? undefined,
      seedColor: options?.seedColor,
    });
    if (dynamic && dynamic.primary) {
      return {
        ...fallback,
        ...dynamic,
      };
    }
  } catch {
    // Dynamic colors unavailable or error in native module
  }

  return fallback;
}

/**
 * Synchronous getter for Android M3 colors.
 */
export function getM3Colors(options?: { scheme?: 'light' | 'dark'; seedColor?: string }): M3Colors {
  const isDark = options?.scheme === 'dark';
  const fallback = isDark ? DARK_M3_PALETTE : LIGHT_M3_PALETTE;

  try {
    const dynamic = getComposeMaterialColors(options);
    if (dynamic && dynamic.primary) {
      return {
        ...fallback,
        ...dynamic,
      };
    }
  } catch {
    // Dynamic colors unavailable
  }

  return fallback;
}

export {
  useComposeMaterialColors as useMaterialColors,
  getComposeMaterialColors as getMaterialColors,
};

export * from './tokens';
