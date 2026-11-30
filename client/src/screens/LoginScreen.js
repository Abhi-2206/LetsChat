/**
 * LoginScreen.js — MiniChat login screen supporting username and password.
 *
 * Features:
 *   - Username (or Email) + password inputs
 *   - Basic validation (required fields)
 *   - Error banner on failed login
 *   - Loading state during async auth
 *   - Link to Registration screen
 *   - Restores user session seamlessly
 */

import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/theme';
import FormInput from '../components/FormInput';
import { useAuth } from '../context/AuthContext';

function validate(username, password) {
  const errors = {};
  if (!username.trim()) {
    errors.username = 'Username is required.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
}

export default function LoginScreen({ navigation, onGoToRegister }) {
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordRef = useRef(null);

  const handleLogin = async () => {
    setGlobalError('');
    const errors = validate(username, password);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    const result = await login({
      username: username.trim(),
      password,
    });
    setIsSubmitting(false);

    if (!result.success) {
      setGlobalError(result.error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" backgroundColor={COLORS.primary} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Top brand hero ─────────────────────────────────────────────── */}
        <View style={styles.hero}>
          <View style={styles.heroIconRing}>
            <Text style={styles.heroIcon}>💬</Text>
          </View>
          <Text style={styles.heroTitle}>MiniChat</Text>
          <Text style={styles.heroSubtitle}>
            Sign in to continue chatting
          </Text>
        </View>

        {/* ── Form card ──────────────────────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>

          {/* Global error banner */}
          {globalError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerIcon}>⚠️</Text>
              <Text style={styles.errorBannerText}>{globalError}</Text>
            </View>
          ) : null}

          <FormInput
            label="Username or Email"
            value={username}
            onChangeText={(v) => {
              setUsername(v);
              if (fieldErrors.username) {
                setFieldErrors((e) => ({ ...e, username: '' }));
              }
              setGlobalError('');
            }}
            placeholder="alexmorgan"
            autoCapitalize="none"
            autoCorrect={false}
            error={fieldErrors.username}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <FormInput
            label="Password"
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              if (fieldErrors.password) {
                setFieldErrors((e) => ({ ...e, password: '' }));
              }
              setGlobalError('');
            }}
            placeholder="Enter your password"
            secureTextEntry
            error={fieldErrors.password}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            inputRef={passwordRef}
          />

          {/* Login button */}
          <TouchableOpacity
            style={[
              styles.primaryButton,
              isSubmitting && styles.primaryButtonDisabled,
            ]}
            onPress={handleLogin}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <Text style={styles.primaryButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Link to Register */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => {
              if (navigation?.navigate) {
                navigation.navigate('Register');
              } else if (onGoToRegister) {
                onGoToRegister();
              }
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>
              Don't have an account?{' '}
              <Text style={styles.secondaryButtonLink}>Create one</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Demo tip */}
        <View style={styles.demoTip}>
          <Text style={styles.demoTipText}>
            🔐 Demo mode — sign in with your username or register a new one. Default demo: alexmorgan / password123
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  scroll: {
    flexGrow: 1,
  },

  /* Hero */
  hero: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  heroIconRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroIcon: {
    fontSize: 36,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.8,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.78)',
    fontWeight: '500',
  },

  /* Form card */
  card: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    flex: 1,
    minHeight: 420,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 20,
    letterSpacing: -0.4,
  },

  /* Error banner */
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.danger,
    gap: 8,
  },
  errorBannerIcon: { fontSize: 15 },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.danger,
    fontWeight: '600',
  },

  /* Buttons */
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: COLORS.primaryDeep,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  primaryButtonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  /* Divider */
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '500',
  },

  /* Secondary link button */
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  secondaryButtonLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  /* Demo tip */
  demoTip: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  demoTipText: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
