import { Pressable, StyleSheet, TextInput, View, type ViewStyle } from 'react-native';

import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';

import { Icon } from './icon';

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFocus?: () => void;
  floating?: boolean;
  style?: ViewStyle;
}

export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search tools',
  onFocus,
  floating,
  style,
}: SearchFieldProps) {
  return (
    <View style={[styles.field, floating && Shadow.lifted, style]}>
      <Icon name="search" size={19} color={Colors.stone} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        placeholder={placeholder}
        placeholderTextColor={Colors.pebble}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={10}>
          <Icon name="close-circle" size={19} color={Colors.pebble} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    minHeight: 50,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.chip,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.ink,
    paddingVertical: 12,
  },
});
