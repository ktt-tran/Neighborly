import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { pickSquarePhoto } from '@/utils/pick-photo';

interface PhotoPickerProps {
  uri: string | null;
  onChange: (uri: string) => void;
  error?: string | false;
}

export function PhotoPicker({ uri, onChange, error }: PhotoPickerProps) {
  const pick = async () => {
    const next = await pickSquarePhoto();
    if (next) onChange(next);
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={pick}
        accessibilityRole="button"
        accessibilityLabel={uri ? 'Change photo' : 'Add a photo'}
        style={[styles.frame, !!error && styles.invalid]}>
        {uri ? (
          <>
            <Image source={{ uri }} style={styles.image} contentFit="cover" />
            <View style={styles.change}>
              <Icon name="camera-outline" size={16} color={Colors.surface} />
              <ThemedText type="smallStrong" tone="inverse">
                Change
              </ThemedText>
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <Icon name="camera-outline" size={32} color={Colors.coralInk} />
            <ThemedText type="bodyStrong">Add a photo</ThemedText>
            <ThemedText type="caption" tone="stone">
              Clear, well-lit photos get more requests
            </ThemedText>
          </View>
        )}
      </Pressable>
      {error ? (
        <ThemedText type="caption" tone="danger">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  frame: {
    aspectRatio: 1.4,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.manilaEdge,
    backgroundColor: Colors.manila,
    overflow: 'hidden',
  },
  invalid: {
    borderColor: Colors.danger,
  },
  image: {
    flex: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: Spacing.md,
  },
  change: {
    position: 'absolute',
    right: Spacing.sm,
    bottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.chip,
    backgroundColor: Colors.overlay,
  },
});
