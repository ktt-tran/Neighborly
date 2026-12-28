import RNDateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { formatShortDate } from '@/utils/format';

import { Icon } from './icon';
import { ThemedText } from './themed-text';

export interface DateFieldProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
}

/**
 * Date input. iOS shows the compact inline picker; Android opens the system
 * dialog on tap (rendering the picker inline on Android opens a dialog on
 * every render, which was a bug in the original Post screen).
 */
export function DateField({ label, value, onChange, minimumDate, maximumDate }: DateFieldProps) {
  if (Platform.OS === 'ios') {
    return (
      <View style={styles.field}>
        <ThemedText type="smallStrong">{label}</ThemedText>
        <RNDateTimePicker
          value={value}
          mode="date"
          display="compact"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          accentColor={Colors.coral}
          onValueChange={(_, date) => onChange(date)}
          style={styles.iosPicker}
        />
      </View>
    );
  }

  const open = () =>
    DateTimePickerAndroid.open({
      value,
      mode: 'date',
      minimumDate,
      maximumDate,
      onValueChange: (_, date) => onChange(date),
    });

  return (
    <View style={styles.field}>
      <ThemedText type="smallStrong">{label}</ThemedText>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatShortDate(value)}. Tap to change.`}
        style={styles.button}>
        <Icon name="calendar-outline" size={18} color={Colors.stone} />
        <ThemedText type="bodyStrong">{formatShortDate(value)}</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    gap: 6,
  },
  iosPicker: {
    alignSelf: 'flex-start',
    marginLeft: -8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    minHeight: 48,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.control,
    borderWidth: 1.5,
    borderColor: Colors.line,
    backgroundColor: Colors.surface,
  },
});
