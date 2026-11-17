import React from 'react';
import { Host } from '@expo/ui';
import { ProgressView as SwiftUIProgressView } from '@expo/ui/swift-ui';
import { tint } from '@expo/ui/swift-ui/modifiers';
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
  const indicatorColor = (color ?? m3Colors.primary) as string;

  return (
    <Host matchContents seedColor={indicatorColor}>
      <SwiftUIProgressView modifiers={[tint(indicatorColor)]} />
    </Host>
  );
}

export default LoadingIndicator;
