import { colors } from '@/theme/colors';
import { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';

import { signUp } from '@/services/authApi';

type Props = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

type FormErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export default function RegisterScreen({
  navigation,
}: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [authError, setAuthError] = useState('');

  const handleRegister = async () => {
    if (loading) {
      return;
    }

    const newErrors: FormErrors = {};

    setAuthError('');

    if (!email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      newErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password =
        'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword =
        'Please confirm your password.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword =
        'Passwords do not match.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    try {
      const data = await signUp(email, password);

      if (!data.session) {
        Alert.alert(
          'Check Your Email',
          'Please check your email for a confirmation link before signing in.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login'),
            },
          ],
          { cancelable: false }
        );
      }
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to register. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logo}>
            <Ionicons
              name="book-outline"
              size={30}
              color={colors.white}
            />
          </View>

          <Text style={styles.appName}>
            TutorHub
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>
            Create Account
          </Text>

          <Text style={styles.description}>
            Register to start booking tutoring sessions.
          </Text>

          {authError ? (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={20}
                color={colors.error}
              />

              <Text style={styles.errorText}>
                {authError}
              </Text>
            </View>
          ) : null}

          <Text style={styles.label}>
            Email
          </Text>

          <TextInput
            style={[
              styles.input,
              errors.email && styles.invalidInput,
            ]}
            placeholder="Enter your email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            editable={!loading}
            accessibilityLabel="Email address"
          />

          {errors.email ? (
            <Text style={styles.fieldError}>
              {errors.email}
            </Text>
          ) : null}

          <Text style={styles.label}>
            Password
          </Text>

          <View
            style={[
              styles.passwordContainer,
              errors.password && styles.invalidInput,
            ]}
          >
            <TextInput
              style={styles.passwordInput}
              placeholder="At least 6 characters"
              placeholderTextColor={colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!loading}
              accessibilityLabel="Password"
            />

            <Pressable
              style={styles.eyeButton}
              onPress={() =>
                setShowPassword(!showPassword)
              }
              accessibilityRole="button"
              accessibilityLabel={
                showPassword
                  ? 'Hide passwords'
                  : 'Show passwords'
              }
            >
              <Ionicons
                name={
                  showPassword
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={21}
                color={colors.primary}
              />
            </Pressable>
          </View>

          {errors.password ? (
            <Text style={styles.fieldError}>
              {errors.password}
            </Text>
          ) : null}

          <Text style={styles.label}>
            Confirm Password
          </Text>

          <TextInput
            style={[
              styles.input,
              errors.confirmPassword &&
                styles.invalidInput,
            ]}
            placeholder="Re-enter your password"
            placeholderTextColor={colors.textSecondary}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            editable={!loading}
            accessibilityLabel="Confirm password"
          />

          {errors.confirmPassword ? (
            <Text style={styles.fieldError}>
              {errors.confirmPassword}
            </Text>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              (pressed || loading) &&
                styles.disabledButton,
            ]}
            onPress={handleRegister}
            disabled={loading}
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator
                size="small"
                color={colors.white}
              />
            ) : (
              <Text style={styles.buttonText}>
                Create Account
              </Text>
            )}
          </Pressable>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already have an account?
            </Text>

            <Pressable
              onPress={() =>
                navigation.navigate('Login')
              }
              disabled={loading}
              accessibilityRole="button"
            >
              <Text style={styles.loginLink}>
                Sign In
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerIcon}>
            <Ionicons
              name="book-outline"
              size={23}
              color={colors.primaryDark}
            />
          </View>

          <Text style={styles.subtitle}>
            Learn together. Grow together.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
  },

  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },

  appName: {
    fontSize: 27,
    fontWeight: '800',
    color: colors.primaryDark,
    letterSpacing: -0.5,
  },

  card: {
    width: '100%',
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },

  description: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 21,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },

  input: {
    minHeight: 50,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },

  passwordContainer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },

  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },

  eyeButton: {
    minWidth: 44,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },

  invalidInput: {
    borderColor: colors.error,
    backgroundColor: '#FEF2F2',
  },

  fieldError: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.error,
    marginTop: 6,
    lineHeight: 18,
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },

  errorText: {
    flex: 1,
    color: colors.error,
    fontSize: 13,
    lineHeight: 20,
  },

  button: {
    minHeight: 52,
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
  },

  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.6,
  },

  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 20,
    marginBottom: 32,
  },

  loginText: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  loginLink: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.accentLight,
    borderRadius: 12,
    padding: 16,
    marginTop: 'auto',
  },

  footerIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  subtitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
    lineHeight: 21,
  },
});