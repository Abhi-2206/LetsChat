/**
 * RegisterScreen.js — MiniChat demo registration screen.
 *
 * Features:
 *   - Full name, email, password, confirm password
 *   - Required field + email format + password match validation
 *   - Error banner on failed registration (e.g. duplicate email)
 *   - Loading state during async auth
 *   - Auto-login after successful registration
 *   - Link back to Login screen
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

// ─── Validation ───────────────────────────────────────────────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validate(fullName, email, password, confirmPassword) {
  const errors = {};

  if (!fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function RegisterScreen({ onGoToLogin }) {
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    setGlobalError('');
  };

  const handleRegister = async () => {
    setGlobalError('');
    const errors = validate(fullName, email, password, confirmPassword);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    const result = await register({ fullName, email, password });
    setIsSubmitting(false);

    if (!result.success) {
      setGlobalError(result.error);
    }
    // On success, AuthContext updates `user` → App.js re-renders into dashboard
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" backgroundColor={COLORS.primaryDark} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Top brand hero ─────────────────────────────────────────────── */}
        <View style={styles.hero}>
          <View style={styles.heroIconRing}>
            <Text style={styles.heroIcon}>✨</Text>
          </View>
          <Text style={styles.heroTitle}>Create Account</Text>
          <Text style={styles.heroSubtitle}>
            Join MiniChat and start messaging
          </Text>
        </View>

        {/* ── Form card ──────────────────────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your details</Text>

          {/* Global error banner */}
          {globalError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerIcon}>⚠️</Text>
              <Text style={styles.errorBannerText}>{globalError}</Text>
            </View>
          ) : null}

          <FormInput
            label="Full name"
            value={fullName}
            onChangeText={(v) => { setFullName(v); clearFieldError('fullName'); }}
            placeholder="Alex Morgan"
            autoCapitalize="words"
            autoCorrect={false}
            error={fieldErrors.fullName}
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
          />

          <FormInput
            label="Email address"
            value={email}
            onChangeText={(v) => { setEmail(v); clearFieldError('email'); }}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={fieldErrors.email}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            inputRef={emailRef}
          />

          <FormInput
            label="Password"
            value={password}
            onChangeText={(v) => { setPassword(v); clearFieldError('password'); }}
            placeholder="At least 6 characters"
            secureTextEntry
            error={fieldErrors.password}
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
            inputRef={passwordRef}
          />

          <FormInput
            label="Confirm password"
            value={confirmPassword}
            onChangeText={(v) => { setConfirmPassword(v); clearFieldError('confirmPassword'); }}
            placeholder="Re-enter your password"
            secureTextEntry
            error={fieldErrors.confirmPassword}
            returnKeyType="done"
            onSubmitEditing={handleRegister}
            inputRef={confirmRef}
          />

          {/* Password strength hint */}
          {password.length > 0 && password.length < 6 ? (
            <View style={styles.strengthHint}>
              <Text style={styles.strengthHintText}>
                🔒 Password too short — minimum 6 characters
              </Text>
            </View>
          ) : null}

          {/* Register button */}
          <TouchableOpacity
            style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]}
            onPress={handleRegister}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <Text style={styles.primaryButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Link to Login */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onGoToLogin}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>
              Already have an account?{' '}
              <Text style={styles.secondaryButtonLink}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Privacy note */}
        <View style={styles.privacyNote}>
          <Text style={styles.privacyNoteText}>
            🔐 Your credentials are stored locally on this device only. No data is sent to any server.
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
    backgroundColor: COLORS.primaryDark,
  },
  scroll: {
    flexGrow: 1,
  },

  /* Hero */
  hero: {
    alignItems: 'center',
    paddingTop: 52,
    paddingBottom: 28,
    paddingHorizontal: 24,
  },
  heroIconRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroIcon: { fontSize: 32 },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 14,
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
    minHeight: 520,
  },
  cardTitle: {
    fontSize: 20,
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

  /* Strength hint */
  strengthHint: {
    backgroundColor: COLORS.warningLight,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  strengthHintText: {
    fontSize: 12,
    color: COLORS.warning,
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
  primaryButtonDisabled: { opacity: 0.65 },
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

  /* Privacy note */
  privacyNote: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  privacyNoteText: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
