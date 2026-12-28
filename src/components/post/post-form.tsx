import { Formik, type FormikHelpers } from 'formik';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { DateField } from '@/components/ui/date-field';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import type { Category } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { cleanText, LIMITS, parsePrice } from '@/utils/validation';

import { CategoryPicker } from './category-picker';
import { LocationField, type PickedLocation } from './location-field';
import { PhotoPicker } from './photo-picker';

export interface PostFormValues {
  image: string | null;
  title: string;
  description: string;
  category: string;
  price: string;
  location: PickedLocation | null;
  availableFrom: Date;
  availableUntil: Date;
}

type Errors = Partial<Record<keyof PostFormValues, string>>;

const DAY_MS = 86_400_000;

export function emptyPostForm(): PostFormValues {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return {
    image: null,
    title: '',
    description: '',
    category: '',
    price: '',
    location: null,
    availableFrom: today,
    availableUntil: new Date(today.getTime() + 30 * DAY_MS),
  };
}

function validate(values: PostFormValues): Errors {
  const errors: Errors = {};
  if (!values.image) errors.image = 'Add a photo so neighbors know what they’re borrowing.';
  if (cleanText(values.title).length < 3) errors.title = 'Give your tool a name, like “Cordless drill”.';
  if (cleanText(values.description).length < 10) {
    errors.description = 'Add a short description: brand, condition, what’s included.';
  }
  if (!values.category) errors.category = 'Choose a category.';
  if (parsePrice(values.price) === null) {
    errors.price = `Enter a daily price from $${LIMITS.priceMin} to $${LIMITS.priceMax}.`;
  }
  if (!values.location) errors.location = 'Set a pickup area.';
  if (values.availableUntil < values.availableFrom) {
    errors.availableUntil = 'The end date must be after the start date.';
  }
  return errors;
}

interface PostFormProps {
  categories: Category[];
  onSubmit: (values: PostFormValues, helpers: FormikHelpers<PostFormValues>) => Promise<void>;
}

export function PostForm({ categories, onSubmit }: PostFormProps) {
  return (
    <Formik<PostFormValues>
      initialValues={emptyPostForm()}
      validate={validate}
      validateOnChange={false}
      onSubmit={onSubmit}>
      {({
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
        resetForm,
        values,
        errors,
        touched,
        submitCount,
        isSubmitting,
      }) => {
        // Show errors for touched fields, and for everything after a submit attempt.
        const show = (field: keyof PostFormValues) =>
          (touched[field] || submitCount > 0) && (errors[field] as string | undefined);

        return (
          <View style={styles.form}>
            <PhotoPicker
              uri={values.image}
              onChange={(uri) => setFieldValue('image', uri)}
              error={show('image')}
            />
            <TextField
              label="What are you lending?"
              placeholder="Cordless drill with two batteries"
              value={values.title}
              onChangeText={handleChange('title')}
              onBlur={handleBlur('title')}
              error={show('title')}
              maxLength={LIMITS.titleMax}
              showCount
            />
            <TextField
              label="Description"
              placeholder="Brand, condition, what’s included, any tips for using it"
              value={values.description}
              onChangeText={handleChange('description')}
              onBlur={handleBlur('description')}
              error={show('description')}
              maxLength={LIMITS.descriptionMax}
              multiline
              showCount
            />
            <CategoryPicker
              categories={categories}
              value={values.category}
              onChange={(id) => setFieldValue('category', id)}
              error={show('category')}
            />
            <TextField
              label="Price per day (USD)"
              placeholder="10"
              value={values.price}
              onChangeText={handleChange('price')}
              onBlur={handleBlur('price')}
              error={show('price')}
              keyboardType="decimal-pad"
              maxLength={6}
            />
            <LocationField
              value={values.location}
              onChange={(loc) => setFieldValue('location', loc)}
              error={show('location')}
            />

            <View style={styles.section}>
              <ThemedText type="smallStrong">When can neighbors borrow it?</ThemedText>
              <View style={styles.dates}>
                <DateField
                  label="From"
                  value={values.availableFrom}
                  minimumDate={emptyPostForm().availableFrom}
                  onChange={(d) => {
                    setFieldValue('availableFrom', d);
                    if (d > values.availableUntil) setFieldValue('availableUntil', d);
                  }}
                />
                <DateField
                  label="Until"
                  value={values.availableUntil}
                  minimumDate={values.availableFrom}
                  onChange={(d) => setFieldValue('availableUntil', d)}
                />
              </View>
              {show('availableUntil') ? (
                <ThemedText type="caption" tone="danger">
                  {show('availableUntil')}
                </ThemedText>
              ) : null}
            </View>

            <View style={styles.actions}>
              <Button
                label="Clear"
                variant="secondary"
                onPress={() => resetForm({ values: emptyPostForm() })}
                disabled={isSubmitting}
                style={styles.clear}
              />
              <Button
                label="Publish listing"
                onPress={() => handleSubmit()}
                loading={isSubmitting}
                style={styles.publish}
              />
            </View>
          </View>
        );
      }}
    </Formik>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.lg,
  },
  section: {
    gap: Spacing.xs,
  },
  dates: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  clear: {
    flex: 1,
  },
  publish: {
    flex: 2,
  },
});
