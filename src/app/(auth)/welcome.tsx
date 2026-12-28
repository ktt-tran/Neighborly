import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TagStack } from '@/components/auth/tag-stack';
import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Fonts, Spacing } from '@/constants/theme';

const STEPS = [
  { title: 'Find it nearby', body: 'See tools your neighbors lend, sorted by how close they are.' },
  { title: 'Request the dates', body: 'Pick the days you need it. The owner confirms in chat.' },
  { title: 'Pick up and return', body: 'Meet at the door, use it, bring it back. That’s it.' },
];

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ThemedText style={styles.wordmark}>neighborly</ThemedText>

        <ThemedText type="hero" accessibilityRole="header" style={styles.headline}>
          Borrow the tool.{'\n'}Skip the store.
        </ThemedText>
        <ThemedText tone="stone" style={styles.lede}>
          Rent drills, mowers, ladders and more from people within walking distance.
        </ThemedText>

        <TagStack />

        <View style={styles.steps}>
          {STEPS.map((step, i) => (
            <View key={step.title} style={styles.step}>
              <ThemedText style={styles.stepNumber}>{i + 1}</ThemedText>
              <View style={styles.stepText}>
                <ThemedText type="subheading">{step.title}</ThemedText>
                <ThemedText type="small" tone="stone">
                  {step.body}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <Button label="Create an account" onPress={() => router.push('/sign-up')} />
        <Button
          label="I already have an account"
          variant="secondary"
          onPress={() => router.push('/sign-in')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  wordmark: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.coral,
    letterSpacing: -0.6,
  },
  headline: {
    marginTop: Spacing.lg,
  },
  lede: {
    maxWidth: 340,
  },
  steps: {
    marginTop: Spacing.md,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
    paddingTop: Spacing.lg,
  },
  step: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  stepNumber: {
    fontFamily: Fonts.display,
    fontSize: 28,
    lineHeight: 30,
    color: Colors.coralInk,
    width: 22,
  },
  stepText: {
    flex: 1,
    gap: 2,
  },
  actions: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
    backgroundColor: Colors.paper,
  },
});
