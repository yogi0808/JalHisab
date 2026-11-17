import React from 'react';
import { ActivityIndicator, ColorValue } from 'react-native';
import { useM3Colors } from '@/theme';

export function LoadingIndicator({
  color,
  size: s = 36,
}: {
  color?: ColorValue;
  size?: number;
}) {
  const m3Colors = useM3Colors();
  const indicatorColor = (color ?? m3Colors.primary) as string;

  return <ActivityIndicator color={indicatorColor} size={s > 24 ? 'large' : 'small'} />;
}

export default LoadingIndicator;
