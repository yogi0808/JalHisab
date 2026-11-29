import React from 'react';
import { BottomSheet as ExpoBottomSheet, RNHostView, type SnapPoint } from '@expo/ui';
import { View, StyleSheet, StyleProp, ViewStyle, useWindowDimensions } from 'react-native';
import { useM3Colors } from '@/theme';

export interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
  snapPoints?: SnapPoint[];
  style?: StyleProp<ViewStyle>;
}

/**
 * Material 3 BottomSheet component.
 * Blends seamlessly with the native M3 bottom sheet container:
 * surfaceContainerLow background, rounded top (28px radius), and onSurface text styling.
 */
export function BottomSheet({
  visible,
  onDismiss,
  children,
  snapPoints = ['half'],
  style,
}: BottomSheetProps) {
  const m3Colors = useM3Colors();
  const { width: windowWidth } = useWindowDimensions();

  if (!visible) return null;

  return (
    <ExpoBottomSheet
      isPresented={visible}
      onDismiss={onDismiss}
      snapPoints={snapPoints}
      showDragIndicator
      containerColor={m3Colors.surfaceContainerLow}
      contentPadding={{ top: 0, bottom: 0, left: 0, right: 0 }}
    >
      <RNHostView
        matchContents={{ vertical: true, horizontal: false }}
        style={{ width: '100%' }}
      >
        <View
          style={[
            styles.container,
            { backgroundColor: m3Colors.surfaceContainerLow, width: windowWidth },
            style,
          ]}
        >
          {children}
        </View>
      </RNHostView>
    </ExpoBottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'stretch',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
});

export default BottomSheet;
