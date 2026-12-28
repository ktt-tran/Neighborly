import { Link } from 'expo-router';
import { Formik } from 'formik';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AuthFormLayout } from '@/components/auth/auth-form-layout';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { resetPassword, signIn } from '@/services/auth';
import { authErrorMessage, isEmail } from '@/utils/validation';

interface SignInValues {
  email: string;
  password: string;
}

function validate(values: SignInValues) {
  const errors: Partial<SignInValues> = {};
  if (!isEmail(values.email)) errors.email = 'Enter the email you signed up with.';
  if (!values.password) errors.password = 'Enter your password.';
  return errors;
}

export default function SignInScreen() {
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = async (values: SignInValues) => {
    setFormError(null);
    try {
      await signIn(values.email, values.password);
      // The auth guard in the root layout moves the user into the app.
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  };

  const onForgotPassword = async (email: string) => {
    if (!isEmail(email)) {
      setFormError('Enter your email above, then tap “Forgot password” again.');
      return;
    }
    try {
      await resetPassword(email);
    } finally {
      // Same message either way, so this screen can't be used to check which emails have accounts.
      Alert.alert('Check your email', `If ${email.trim()} has an account, a reset link is on its way.`);
    }
  };

  return (
    <AuthFormLayout title="Welcome back" subtitle="Sign in to see what your neighbors are lending.">
      <Formik<SignInValues>
        initialValues={{ email: '', password: '' }}
        validate={validate}
        validateOnChange={false}
        onSubmit={onSubmit}>
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting }) => (
          <View style={styles.form}>
            <FormError message={formError} />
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
              returnKeyType="next"
            />
            <TextField
              label="Password"
              value={values.password}
              onChangeText={handleChange('password')}
              onBlur={handleBlur('password')}
              error={touched.password && errors.password}
              secureTextEntry
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={() => handleSubmit()}
            />
            <Button label="Sign in" onPress={() => handleSubmit()} loading={isSubmitting} />
            <Button
              label="Forgot password"
              variant="quiet"
              onPress={() => onForgotPassword(values.email)}
            />
          </View>
        )}
      </Formik>

      <ThemedText type="small" tone="stone" style={styles.footer}>
        New to Neighborly?{' '}
        <Link href="/sign-up" replace>
          <ThemedText type="smallStrong" tone="coral">
            Create an account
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
