import React from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useM3Colors } from '@/theme';

export interface SearchBarProps {
  value: string;
  placeholder?: string;
  onChangeText: (text: string) => void;
  style?: StyleProp<ViewStyle>;
  onClear?: () => void;
  autoFocus?: boolean;
}

/**
 * Material 3 SearchBar component for Android.
 * Features a full pill container (height: 52, borderRadius: 28),
 * surfaceContainerHigh background, leading search icon, and trailing clear button.
 */
export function SearchBar({
  value,
  placeholder = 'Search...',
  onChangeText,
  style,
  onClear,
  autoFocus = false,
}: SearchBarProps) {
  const m3Colors = useM3Colors();

  const handleClear = () => {
    onChangeText('');
    onClear?.();
  };

  const hasValue = Boolean(value && value.length > 0);

  return (
    <View
      style={[
        styles.searchContainer,
        { backgroundColor: m3Colors.surfaceContainerHigh },
        style,
      ]}
    >
      <SymbolView
        name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
        size={20}
        tintColor={m3Colors.onSurfaceVariant}
      />
      <TextInput
        key="search-text-input"
        style={[styles.searchInput, { color: m3Colors.onSurface }]}
        placeholder={placeholder}
        placeholderTextColor={m3Colors.onSurfaceVariant}
        value={value}
        onChangeText={onChangeText}
        autoCorrect={false}
        autoCapitalize="none"
        autoFocus={autoFocus}
        cursorColor={m3Colors.primary}
        selectionColor={m3Colors.primaryContainer}
        returnKeyType="search"
      />
      {hasValue && (
        <TouchableOpacity
          onPress={handleClear}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={styles.clearButton}
        >
          <SymbolView
            name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
            size={20}
            tintColor={m3Colors.onSurfaceVariant}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    height: 52,
    borderRadius: 28,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
    paddingHorizontal: 12,
    margin: 0,
    includeFontPadding: false,
  },
  clearButton: {
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SearchBar;
