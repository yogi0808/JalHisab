import React from 'react';
import { Host, RNHostView } from '@expo/ui';
import { OutlinedCard } from '@expo/ui/jetpack-compose';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';
import { StyleProp, ViewStyle, View } from 'react-native';
import { useM3Colors } from '@/theme';

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const m3Colors = useM3Colors();

  return (
    <Host matchContents seedColor={m3Colors.primary} style={style}>
      <OutlinedCard
        border={{ width: 1, color: m3Colors.outlineVariant }}
        colors={{ containerColor: m3Colors.surfaceContainerLowest }}
        modifiers={[fillMaxWidth()]}
      >
        <RNHostView style={{ padding: 16 }}>
          <View>{children}</View>
        </RNHostView>
      </OutlinedCard>
    </Host>
  );
}

export default Card;
