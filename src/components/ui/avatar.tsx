import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { initials } from '@/utils/format';

import { ThemedText } from './themed-text';

interface AvatarProps {
  name: string;
  photoURL?: string | null;
  size?: number;
}

export function Avatar({ name, photoURL, size = 44 }: AvatarProps) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (photoURL) {
    return (
      <Image
        source={{ uri: photoURL }}
        style={[styles.base, dimension]}
        contentFit="cover"
        accessibilityLabel={`${name}’s photo`}
      />
    );
  }

  return (
    <View style={[styles.base, styles.fallback, dimension]} accessibilityLabel={name}>
      <ThemedText style={[styles.initials, { fontSize: size * 0.38 }]}>{initials(name)}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.line,
  },
  fallback: {
    backgroundColor: Colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: Fonts.displayBold,
    color: Colors.ink,
  },
});
