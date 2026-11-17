export type RgbaHex = `#${string}`;

export interface M3Colors {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  inversePrimary: string;

  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;

  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;

  background: string;
  onBackground: string;

  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  surfaceTint: string;
  inverseSurface: string;
  inverseOnSurface: string;

  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;

  outline: string;
  outlineVariant: string;

  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;

  scrim: string;

  primaryFixed: string;
  primaryFixedDim: string;
  onPrimaryFixed: string;
  onPrimaryFixedVariant: string;

  secondaryFixed: string;
  secondaryFixedDim: string;
  onSecondaryFixed: string;
  onSecondaryFixedVariant: string;

  tertiaryFixed: string;
  tertiaryFixedDim: string;
  onTertiaryFixed: string;
  onTertiaryFixedVariant: string;
}

/**
 * Material 3 Light Palette derived from DESIGN.md (Hydro Utilitarian).
 */
export const LIGHT_M3_PALETTE: M3Colors = {
  surface: '#f8f9ff',
  surfaceDim: '#cbdbf5',
  surfaceBright: '#f8f9ff',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#eff4ff',
  surfaceContainer: '#e5eeff',
  surfaceContainerHigh: '#dce9ff',
  surfaceContainerHighest: '#d3e4fe',
  onSurface: '#0b1c30',
  onSurfaceVariant: '#3f4850',
  inverseSurface: '#213145',
  inverseOnSurface: '#eaf1ff',
  outline: '#707881',
  outlineVariant: '#bfc7d2',
  surfaceTint: '#006398',
  primary: '#006194',
  onPrimary: '#ffffff',
  primaryContainer: '#007bb9',
  onPrimaryContainer: '#fdfcff',
  inversePrimary: '#93ccff',
  secondary: '#00687a',
  onSecondary: '#ffffff',
  secondaryContainer: '#57dffe',
  onSecondaryContainer: '#006172',
  tertiary: '#006947',
  onTertiary: '#ffffff',
  tertiaryContainer: '#00855b',
  onTertiaryContainer: '#f5fff6',
  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',
  primaryFixed: '#cce5ff',
  primaryFixedDim: '#93ccff',
  onPrimaryFixed: '#001d31',
  onPrimaryFixedVariant: '#004b73',
  secondaryFixed: '#acedff',
  secondaryFixedDim: '#4cd7f6',
  onSecondaryFixed: '#001f26',
  onSecondaryFixedVariant: '#004e5c',
  tertiaryFixed: '#6ffbbe',
  tertiaryFixedDim: '#4edea3',
  onTertiaryFixed: '#002113',
  onTertiaryFixedVariant: '#005236',
  background: '#f8f9ff',
  onBackground: '#0b1c30',
  surfaceVariant: '#d3e4fe',
  scrim: '#000000',
};

/**
 * Material 3 Dark Palette paired with DESIGN.md tokens.
 */
export const DARK_M3_PALETTE: M3Colors = {
  surface: '#0b1c30',
  surfaceDim: '#0b1c30',
  surfaceBright: '#34465d',
  surfaceContainerLowest: '#061527',
  surfaceContainerLow: '#112135',
  surfaceContainer: '#17273c',
  surfaceContainerHigh: '#213145',
  surfaceContainerHighest: '#2c3c51',
  onSurface: '#eaf1ff',
  onSurfaceVariant: '#bfc7d2',
  inverseSurface: '#eaf1ff',
  inverseOnSurface: '#0b1c30',
  outline: '#89929b',
  outlineVariant: '#3f4850',
  surfaceTint: '#93ccff',
  primary: '#93ccff',
  onPrimary: '#003353',
  primaryContainer: '#004b73',
  onPrimaryContainer: '#cce5ff',
  inversePrimary: '#006194',
  secondary: '#4cd7f6',
  onSecondary: '#003640',
  secondaryContainer: '#004e5c',
  onSecondaryContainer: '#acedff',
  tertiary: '#4edea3',
  onTertiary: '#003823',
  tertiaryContainer: '#005236',
  onTertiaryContainer: '#6ffbbe',
  error: '#ffb4ab',
  onError: '#690005',
  errorContainer: '#93000a',
  onErrorContainer: '#ffdad6',
  primaryFixed: '#cce5ff',
  primaryFixedDim: '#93ccff',
  onPrimaryFixed: '#001d31',
  onPrimaryFixedVariant: '#004b73',
  secondaryFixed: '#acedff',
  secondaryFixedDim: '#4cd7f6',
  onSecondaryFixed: '#001f26',
  onSecondaryFixedVariant: '#004e5c',
  tertiaryFixed: '#6ffbbe',
  tertiaryFixedDim: '#4edea3',
  onTertiaryFixed: '#002113',
  onTertiaryFixedVariant: '#005236',
  background: '#0b1c30',
  onBackground: '#eaf1ff',
  surfaceVariant: '#3f4850',
  scrim: '#000000',
};

/**
 * Domain-specific operational indicators from DESIGN.md
 */
export const OPERATIONAL_COLORS = {
  emerald: '#10B981',
  emeraldLight: '#ECFDF5',
  emeraldDark: '#047857',
  amber: '#F59E0B',
  amberLight: '#FEF3C7',
  amberDark: '#B45309',
  slate: '#64748B',
  slateLight: '#F1F5F9',
  slateDark: '#334155',
  border: '#E2E8F0',
};
