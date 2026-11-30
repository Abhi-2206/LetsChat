import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/theme';
import Avatar from '../components/Avatar';
import { CURRENT_USER } from '../data/conversations';
import { useAuth } from '../context/AuthContext';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function EditProfileScreen({ navigation }) {
  const { user, updateProfile } = useAuth();

  const displayName = user?.fullName || CURRENT_USER.name;
  const displayEmail = user?.email || CURRENT_USER.email;
  const displayUsername =
    user?.username || user?.email?.split('@')[0] || 'alexmorgan';
  const displayInitials = user?.avatarInitials || CURRENT_USER.avatarInitials;

  const [nameInput, setNameInput] = useState(displayName);
  const [usernameInput, setUsernameInput] = useState(displayUsername);
  const [emailInput, setEmailInput] = useState(displayEmail);
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    const errors = {};

    if (!nameInput.trim()) {
      errors.name = 'Full name is required.';
    } else if (nameInput.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }

    const trimmedUser = usernameInput.trim().toLowerCase();
    if (!trimmedUser) {
      errors.username = 'Username is required.';
    } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(trimmedUser)) {
      errors.username = '3-20 characters, letters, numbers, or _ only.';
    }

    if (!emailInput.trim()) {
      errors.email = 'Email address is required.';
    } else if (!isValidEmail(emailInput)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSaving(true);
    setFormErrors({});

    try {
      const result = await updateProfile({
        fullName: nameInput.trim(),
        username: trimmedUser,
        email: emailInput.trim().toLowerCase(),
      });

      if (!result.success) {
        setFormErrors({ general: result.error || 'Failed to update profile.' });
        setIsSaving(false);
        return;
      }

      setIsSaving(false);
      const msg = 'Profile updated successfully!';
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Success', msg, [{ text: 'OK' }]);
      }
      navigation?.goBack();
    } catch {
      setFormErrors({ general: 'An unexpected error occurred while saving.' });
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={COLORS.card} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar Preview */}
          <View style={styles.avatarSection}>
            <Avatar
              initials={displayInitials}
              size={80}
              backgroundColor={COLORS.primary}
              textColor={COLORS.white}
            />
            <Text style={styles.avatarUsername}>@{displayUsername}</Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {formErrors.general && (
              <View style={styles.generalErrorBanner}>
                <Text style={styles.generalErrorText}>{formErrors.general}</Text>
              </View>
            )}

            {/* Full Name Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <TextInput
                style={[styles.input, formErrors.name && styles.inputError]}
                value={nameInput}
                onChangeText={(text) => {
                  setNameInput(text);
                  if (formErrors.name) setFormErrors({ ...formErrors, name: null });
                }}
                placeholder="Your full name"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="words"
              />
              {formErrors.name && (
                <Text style={styles.errorText}>{formErrors.name}</Text>
              )}
            </View>

            {/* Username Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Username</Text>
              <TextInput
                style={[styles.input, formErrors.username && styles.inputError]}
                value={usernameInput}
                onChangeText={(text) => {
                  setUsernameInput(text);
                  if (formErrors.username)
                    setFormErrors({ ...formErrors, username: null });
                }}
                placeholder="Unique username"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
              />
              {formErrors.username && (
                <Text style={styles.errorText}>{formErrors.username}</Text>
              )}
            </View>

            {/* Email Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email Address</Text>
              <TextInput
                style={[styles.input, formErrors.email && styles.inputError]}
                value={emailInput}
                onChangeText={(text) => {
                  setEmailInput(text);
                  if (formErrors.email) setFormErrors({ ...formErrors, email: null });
                }}
                placeholder="your.email@example.com"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {formErrors.email && (
                <Text style={styles.errorText}>{formErrors.email}</Text>
              )}
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => navigation?.goBack()}
                activeOpacity={0.7}
                disabled={isSaving}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
                onPress={handleSave}
                activeOpacity={0.8}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.card },
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backButton: {
    padding: 6,
    width: 40,
  },
  backButtonText: {
    fontSize: 32,
    color: COLORS.primary,
    fontWeight: '300',
    marginTop: -4,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSpacer: { width: 40 },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 16,
  },
  avatarUsername: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 8,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  generalErrorBanner: {
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  generalErrorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '500',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    height: 44,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: COLORS.text,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveButton: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 110,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
