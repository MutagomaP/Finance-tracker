import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { HelperText, Snackbar, Text, TextInput } from 'react-native-paper';

import CustomButton from '../components/CustomButton';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme/theme';
import { validateLogin } from '../utils/validators';

const LoginScreen = () => {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  const handleLogin = async () => {
    const { valid, errors: validationErrors } = validateLogin({ username, password });
    setErrors(validationErrors);
    if (!valid) return;

    setLoading(true);
    try {
      await signIn(username.trim(), password);
      // Navigation switches automatically once the user state is set.
    } catch (e) {
      setSnackbar(e.message || e.friendlyMessage || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoWrap}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>$</Text>
          </View>
          <Text variant="headlineMedium" style={styles.title}>
            Finance Tracker
          </Text>
          <Text style={styles.subtitle}>Track expenses. Stay on budget.</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Username"
            mode="outlined"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            keyboardType="email-address"
            left={<TextInput.Icon icon="account" />}
            error={!!errors.username}
            style={styles.input}
          />
          <HelperText type="error" visible={!!errors.username}>
            {errors.username}
          </HelperText>

          <TextInput
            label="Password"
            mode="outlined"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            left={<TextInput.Icon icon="lock" />}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword((s) => !s)}
              />
            }
            error={!!errors.password}
            style={styles.input}
          />
          <HelperText type="error" visible={!!errors.password}>
            {errors.password}
          </HelperText>

          <CustomButton onPress={handleLogin} loading={loading} style={styles.loginBtn}>
            Login
          </CustomButton>

          <Text style={styles.hint}>
            Use a username/password from the MockAPI users collection.
          </Text>
        </View>
      </ScrollView>

      <Snackbar
        visible={!!snackbar}
        onDismiss={() => setSnackbar('')}
        duration={3500}
        style={styles.snackbar}
      >
        {snackbar}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  logoText: {
    color: colors.white,
    fontSize: 40,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    marginTop: 4,
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    elevation: 2,
  },
  input: {
    backgroundColor: colors.surface,
  },
  loginBtn: {
    marginTop: spacing.sm,
  },
  hint: {
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  snackbar: {
    backgroundColor: colors.danger,
  },
});

export default LoginScreen;
