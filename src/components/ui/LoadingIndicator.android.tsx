import React from 'react';
import { Host } from '@expo/ui';
import { LoadingIndicator as ComposeLoadingIndicator } from '@expo/ui/jetpack-compose';
import { size } from '@expo/ui/jetpack-compose/modifiers';
import { ColorValue } from 'react-native';
import { useM3Colors } from '@/theme';

export function LoadingIndicator({
  color,
  size: s = 36,
}: {
  color?: ColorValue;
  size?: number;
}) {
  const m3Colors = useM3Colors();
  const indicatorColor = color ?? m3Colors.primary;

  return (
    <Host matchContents seedColor={indicatorColor}>
      <ComposeLoadingIndicator color={indicatorColor} modifiers={[size(s, s)]} />
    </Host>
  );
}

export default LoadingIndicator;
