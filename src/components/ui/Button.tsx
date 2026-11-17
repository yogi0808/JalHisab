import React from 'react';
import { Host, Button as ExpoButton } from '@expo/ui';
import { View, StyleSheet, StyleProp, ViewStyle, ColorValue } from 'react-native';
import { useM3Colors } from '@/theme';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'filled' | 'outlined' | 'text';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: ColorValue;
  fullWidth?: boolean;
}

/**
 * Universal Button component with Material 3 theming.
 */
export function Button({
  label,
  onPress,
  variant = 'filled',
  disabled,
  style,
  color,
  fullWidth,
}: ButtonProps) {
  const m3Colors = useM3Colors();
  const seedColor = color ?? m3Colors.primary;
  const flatStyle = StyleSheet.flatten(style);
  const isFullWidth =
    fullWidth || flatStyle?.width === '100%' || flatStyle?.alignSelf === 'stretch';

  return (
    <View style={[{ width: isFullWidth ? '100%' : undefined }, style]}>
      <Host
        matchContents={isFullWidth ? { vertical: true, horizontal: false } : true}
        style={isFullWidth ? { width: '100%' } : undefined}
        seedColor={seedColor}
      >
        <ExpoButton
          label={label}
          onPress={onPress}
          variant={variant}
          disabled={disabled}
          style={isFullWidth ? { width: '100%' } : undefined}
        />
      </Host>
    </View>
  );
}

export default Button;
