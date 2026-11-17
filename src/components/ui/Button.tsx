import React from 'react';
import { Host, Button as ExpoButton } from '@expo/ui';
import { View, StyleProp, ViewStyle, ColorValue } from 'react-native';
import { useM3Colors } from '@/theme';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'filled' | 'outlined' | 'text';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: ColorValue;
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
}: ButtonProps) {
  const m3Colors = useM3Colors();
  const seedColor = color ?? m3Colors.primary;

  return (
    <View style={style}>
      <Host matchContents seedColor={seedColor}>
        <ExpoButton
          label={label}
          onPress={onPress}
          variant={variant}
          disabled={disabled}
        />
      </Host>
    </View>
  );
}

export default Button;
