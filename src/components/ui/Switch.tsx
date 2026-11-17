import React from 'react';
import { Host, Switch as ExpoSwitch } from '@expo/ui';
import { View, StyleProp, ViewStyle, ColorValue } from 'react-native';
import { useM3Colors } from '@/theme';

export interface SwitchProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: ColorValue;
}

/**
 * Universal Switch component with Material 3 theming.
 */
export function Switch({
  value,
  onValueChange,
  label,
  disabled,
  style,
  color,
}: SwitchProps) {
  const m3Colors = useM3Colors();
  const seedColor = color ?? m3Colors.primary;

  return (
    <View style={style}>
      <Host matchContents seedColor={seedColor}>
        <ExpoSwitch
          value={value}
          onValueChange={onValueChange}
          label={label}
          disabled={disabled}
        />
      </Host>
    </View>
  );
}

export default Switch;
