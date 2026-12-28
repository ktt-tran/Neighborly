import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { IconButton } from '@/components/ui/icon-button';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { useCategories } from '@/hooks/use-categories';
import { useCurrentUser } from '@/providers/auth-provider';
import { updateUserProfile } from '@/services/users';
import { pickSquarePhoto } from '@/utils/pick-photo';
import { cleanText, LIMITS } from '@/utils/validation';

interface ProfileValues {
  displayName: string;
  neighborhood: string;
  bio: string;
  interests: string[];
}

export default function EditProfileScreen() {
  const router = useRouter();
  const profile = useCurrentUser();
  const categories = useCategories();
  const [newPhoto, setNewPhoto] = useState<string | null>(null);

  const changePhoto = async () => {
    const uri = await pickSquarePhoto();
    if (uri) setNewPhoto(uri);
  };

  const onSubmit = async (values: ProfileValues) => {
    try {
      await updateUserProfile(profile.id, { ...values, newPhotoUri: newPhoto });
      router.back();
    } catch (error) {
      Alert.alert('Profile not saved', (error as Error).message || 'Try again in a moment.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <Formik<ProfileValues>
        initialValues={{
          displayName: profile.displayName,
          neighborhood: profile.neighborhood,
          bio: profile.bio,
          interests: profile.interests,
        }}
        validate={(v) =>
          cleanText(v.displayName).length < 2 ? { displayName: 'Enter your name.' } : {}
        }
        onSubmit={onSubmit}>
        {({ handleChange, handleSubmit, setFieldValue, values, errors, isSubmitting }) => (
          <>
            <View style={styles.bar}>
              <IconButton icon="close" label="Cancel" onPress={() => router.back()} />
              <ThemedText type="subheading">Edit profile</ThemedText>
              <Button
                label="Save"
                size="compact"
                onPress={() => handleSubmit()}
                loading={isSubmitting}
              />
            </View>

            <KeyboardAvoidingView
              style={styles.flex}
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
                <Pressable
                  onPress={changePhoto}
                  accessibilityRole="button"
                  accessibilityLabel="Change profile photo"
                  style={styles.photo}>
                  <Avatar
                    name={values.displayName || profile.displayName}
                    photoURL={newPhoto ?? profile.photoURL}
                    size={96}
                  />
                  <ThemedText type="smallStrong" tone="coral">
                    Change photo
                  </ThemedText>
                </Pressable>

                <TextField
                  label="Name"
                  value={values.displayName}
                  onChangeText={handleChange('displayName')}
                  error={errors.displayName}
                  maxLength={LIMITS.nameMax}
                  hint="Neighbors see your first name and last initial."
                />
                <TextField
                  label="Neighborhood"
                  value={values.neighborhood}
                  onChangeText={handleChange('neighborhood')}
                  maxLength={LIMITS.neighborhoodMax}
                />
                <TextField
                  label="About you"
                  placeholder="Weekend woodworker, happy to show you how the saw works."
                  value={values.bio}
                  onChangeText={handleChange('bio')}
                  maxLength={LIMITS.bioMax}
                  multiline
                  showCount
                />

                <View style={styles.interests}>
                  <ThemedText type="smallStrong">What do you borrow most?</ThemedText>
                  <ThemedText type="caption" tone="stone">
                    These show up first in your feed.
                  </ThemedText>
                  <View style={styles.chips}>
                    {categories.map((c) => {
                      const on = values.interests.includes(c.id);
                      return (
                        <Chip
                          key={c.id}
                          label={c.label}
                          icon={c.icon}
                          selected={on}
                          onPress={() =>
                            setFieldValue(
                              'interests',
                              on
                                ? values.interests.filter((i) => i !== c.id)
                                : [...values.interests, c.id],
                            )
                          }
                        />
                      );
                    })}
                  </View>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </>
        )}
      </Formik>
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
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.line,
  },
  form: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  photo: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  interests: {
    gap: Spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
});
