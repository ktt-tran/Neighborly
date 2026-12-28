import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

/** Shown in development when the Firebase environment variables are missing. */
export function SetupRequired() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.body}>
        <ThemedText type="title">Connect Firebase to continue</ThemedText>
        <ThemedText tone="stone">
          Neighborly needs your Firebase project settings. Copy the example file, fill in the values
          from your Firebase console, then restart the dev server.
        </ThemedText>
        <View style={styles.code}>
          <ThemedText style={styles.mono}>cp .env.example .env.local</ThemedText>
          <ThemedText style={styles.mono}>npx expo start --clear</ThemedText>
        </View>
        <ThemedText type="small" tone="stone">
          Then deploy the security rules: firebase deploy --only firestore,storage
        </ThemedText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  body: {
    padding: Spacing.lg,
    gap: Spacing.md,
    marginTop: Spacing.xxl,
  },
  code: {
    backgroundColor: Colors.ink,
    borderRadius: Radius.control,
    padding: Spacing.md,
    gap: 4,
  },
  mono: {
    fontFamily: Fonts.bodyMedium,
    color: Colors.manila,
    fontSize: 14,
  },
});
