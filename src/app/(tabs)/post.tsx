import type { FormikHelpers } from 'formik';
import { useRouter } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { emptyPostForm, PostForm, type PostFormValues } from '@/components/post/post-form';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Colors, Spacing } from '@/constants/theme';
import { useCategories } from '@/hooks/use-categories';
import { useCurrentUser } from '@/providers/auth-provider';
import { createListing } from '@/services/listings';
import { parsePrice } from '@/utils/validation';

export default function PostScreen() {
  const router = useRouter();
  const profile = useCurrentUser();
  const categories = useCategories();

  const onSubmit = async (values: PostFormValues, helpers: FormikHelpers<PostFormValues>) => {
    try {
      // validate() guarantees these are present.
      const listingId = await createListing(profile, {
        title: values.title,
        description: values.description,
        category: values.category,
        pricePerDay: parsePrice(values.price)!,
        localImageUri: values.image!,
        locationLabel: values.location!.label,
        coordinate: values.location!.coordinate,
        availableFrom: values.availableFrom,
        availableUntil: values.availableUntil,
      });
      helpers.resetForm({ values: emptyPostForm() });
      router.push({ pathname: '/listing/[id]', params: { id: listingId } });
    } catch (error) {
      Alert.alert(
        'Listing not published',
        (error as Error).message || 'Check your connection and try again.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <ScreenHeader
            title="Lend a tool"
            subtitle="Earn from things you already own. It takes about two minutes."
          />
          <View style={styles.form}>
            <PostForm categories={categories} onSubmit={onSubmit} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    paddingBottom: Spacing.xxl,
  },
  form: {
    paddingHorizontal: Spacing.lg,
  },
});
