import { Link } from 'expo-router';
import { Formik } from 'formik';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthFormLayout } from '@/components/auth/auth-form-layout';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { signUp } from '@/services/auth';
import { authErrorMessage, cleanText, isEmail, LIMITS } from '@/utils/validation';

interface SignUpValues {
  name: string;
  neighborhood: string;
  email: string;
  password: string;
}

function validate(values: SignUpValues) {
  const errors: Partial<SignUpValues> = {};
  if (cleanText(values.name).length < 2) errors.name = 'Enter your name.';
  if (!isEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (values.password.length < LIMITS.passwordMin) {
    errors.password = `Use at least ${LIMITS.passwordMin} characters.`;
  } else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Include at least one letter and one number.';
  }
  return errors;
}

export default function SignUpScreen() {
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = async (values: SignUpValues) => {
    setFormError(null);
    try {
      await signUp(values);
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  };

  return (
    <AuthFormLayout
      title="Join your neighborhood"
      subtitle="Neighbors see your first name and last initial.">
      <Formik<SignUpValues>
        initialValues={{ name: '', neighborhood: '', email: '', password: '' }}
        validate={validate}
        validateOnChange={false}
        onSubmit={onSubmit}>
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting }) => (
          <View style={styles.form}>
            <FormError message={formError} />
            <TextField
              label="Your name"
              placeholder="Sarah Martinez"
              value={values.name}
              onChangeText={handleChange('name')}
              onBlur={handleBlur('name')}
              error={touched.name && errors.name}
              maxLength={LIMITS.nameMax}
              autoComplete="name"
              textContentType="name"
            />
            <TextField
              label="Neighborhood"
              placeholder="Adams Morgan"
              hint="Optional. Shown on your profile."
              value={values.neighborhood}
              onChangeText={handleChange('neighborhood')}
              maxLength={LIMITS.neighborhoodMax}
            />
            <TextField
              label="Email"
              value={values.email}
              onChangeText={handleChange('email')}
              onBlur={handleBlur('email')}
              error={touched.email && errors.email}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            <TextField
              label="Password"
              hint={`At least ${LIMITS.passwordMin} characters, with a letter and a number.`}
              value={values.password}
              onChangeText={handleChange('password')}
              onBlur={handleBlur('password')}
              error={touched.password && errors.password}
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
            />
            <Button label="Create account" onPress={() => handleSubmit()} loading={isSubmitting} />
          </View>
        )}
      </Formik>

      <ThemedText type="small" tone="stone" style={styles.footer}>
        Already have an account?{' '}
        <Link href="/sign-in" replace>
          <ThemedText type="smallStrong" tone="coral">
            Sign in
          </ThemedText>
        </Link>
      </ThemedText>
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.md,
  },
  footer: {
    textAlign: 'center',
  },
});
