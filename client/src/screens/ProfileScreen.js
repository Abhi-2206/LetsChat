import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { COLORS } from '../constants/theme';
import Avatar from '../components/Avatar';
import { CURRENT_USER } from '../data/conversations';
import { useAuth } from '../context/AuthContext';

// ─── Email Validation Helper ─────────────────────────────────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ─── Format Creation Date ────────────────────────────────────────────────────
function formatCreationDate(dateString) {
  if (!dateString) return 'Joined November 2026';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Joined November 2026';
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Joined November 2026';
  }
}

export default function ProfileScreen({ navigation, onBackToChats }) {
  const { user, logout, updateProfile } = useAuth();

  // Active user data with fallback to sample defaults
  const displayName = user?.fullName || CURRENT_USER.name;
  const displayEmail = user?.email || CURRENT_USER.email;
  const displayUsername =
    user?.username || user?.email?.split('@')[0] || 'alexmorgan';
  const displayHandle = `@${displayUsername}`;
  const displayInitials = user?.avatarInitials || CURRENT_USER.avatarInitials;
  const creationDateFormatted = formatCreationDate(
    user?.createdAt || '2026-01-15T10:00:00.000Z'
  );

  // ─── Edit Profile State ────────────────────────────────────────────────────
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);
  const [usernameInput, setUsernameInput] = useState(displayUsername);
  const [emailInput, setEmailInput] = useState(displayEmail);
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');

  // Sync inputs if user changes in context
  useEffect(() => {
    setNameInput(displayName);
    setUsernameInput(displayUsername);
    setEmailInput(displayEmail);
  }, [displayName, displayUsername, displayEmail]);

  // Open Edit Mode
  const handleOpenEdit = () => {
    if (navigation?.navigate) {
      navigation.navigate('EditProfile');
      return;
    }
    setNameInput(displayName);
    setUsernameInput(displayUsername);
    setEmailInput(displayEmail);
    setFormErrors({});
    setSuccessBanner('');
    setIsEditing(true);
  };

  // Cancel Edit Mode
  const handleCancelEdit = () => {
    setNameInput(displayName);
    setUsernameInput(displayUsername);
    setEmailInput(displayEmail);
    setFormErrors({});
    setIsEditing(false);
  };

  // Save Profile Changes
  const handleSaveProfile = async () => {
    setSuccessBanner('');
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
      errors.username = 'Username must be 3-20 characters (letters, numbers, underscores).';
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

    setFormErrors({});
    setIsSaving(true);

    const result = await updateProfile({
      fullName: nameInput.trim(),
      username: trimmedUser,
      email: emailInput.trim(),
    });

    setIsSaving(false);

    if (result.success) {
      setIsEditing(false);
      setSuccessBanner('Profile updated successfully!');
      setTimeout(() => setSuccessBanner(''), 4000);
    } else {
      setFormErrors({ general: result.error || 'Failed to update profile.' });
    }
  };

  // ─── Logout with Confirmation ──────────────────────────────────────────────
  const handleLogout = () => {
    const doLogout = () => {
      logout();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out of MiniChat?')) {
        doLogout();
      }
    } else {
      Alert.alert(
        'Log Out',
        'Are you sure you want to log out of MiniChat?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Log Out', style: 'destructive', onPress: doLogout },
        ]
      );
    }
  };

  const handleSettingPress = (title) => {
    const msg = `${title} settings will be configurable in future updates.`;
    if (Platform.OS === 'web') {
      window.alert(msg);
    } else {
      Alert.alert(title, msg, [{ text: 'OK' }]);
    }
  };

  const settingsItems = [
    { id: '1', title: 'Active Status', subtitle: 'Turned on', icon: '🟢' },
    { id: '2', title: 'Notifications & Sounds', subtitle: 'Push notifications active', icon: '🔔' },
    { id: '3', title: 'Privacy & Security', subtitle: 'End-to-end encryption ready', icon: '🔒' },
    { id: '4', title: 'Appearance & Theme', subtitle: 'Messenger Blue (Light)', icon: '🎨' },
    { id: '5', title: 'Help & Support', subtitle: 'MiniChat Help Center', icon: '💬' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        {!isEditing && (
          <TouchableOpacity
            style={styles.editHeaderButton}
            onPress={handleOpenEdit}
            activeOpacity={0.7}
          >
            <Text style={styles.editHeaderButtonText}>✏️ Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        {/* Success Banner */}
        {successBanner ? (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerIcon}>✓</Text>
            <Text style={styles.successBannerText}>{successBanner}</Text>
          </View>
        ) : null}

        {/* ── 1. Main Profile Card ────────────────────────────────────────── */}
        <View style={styles.userCard}>
          <View style={styles.avatarContainer}>
            <Avatar
              initials={displayInitials}
              size={86}
              backgroundColor={COLORS.primary}
              textColor={COLORS.white}
              isOnline={true}
              showStatus={true}
            />
          </View>

          {!isEditing ? (
            /* View Mode */
            <View style={styles.viewModeDetails}>
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userEmail}>{displayEmail}</Text>
              <Text style={styles.userHandle}>{displayHandle}</Text>
              <Text style={styles.userBio}>{CURRENT_USER.bio}</Text>

              <TouchableOpacity
                style={styles.editProfileButton}
                onPress={handleOpenEdit}
                activeOpacity={0.8}
              >
                <Text style={styles.editProfileButtonText}>✏️ Edit Profile</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* ── 2. Edit Profile Mode ────────────────────────────────────── */
            <View style={styles.editModeContainer}>
              <Text style={styles.editSectionTitle}>Edit Profile Information</Text>

              {formErrors.general ? (
                <View style={styles.generalErrorBox}>
                  <Text style={styles.generalErrorText}>{formErrors.general}</Text>
                </View>
              ) : null}

              {/* Full Name Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput
                  style={[
                    styles.textInputField,
                    formErrors.name && styles.textInputFieldDanger,
                  ]}
                  value={nameInput}
                  onChangeText={(text) => {
                    setNameInput(text);
                    if (formErrors.name) {
                      setFormErrors((prev) => ({ ...prev, name: '' }));
                    }
                  }}
                  placeholder="Enter your full name"
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="words"
                />
                {formErrors.name ? (
                  <Text style={styles.fieldErrorText}>{formErrors.name}</Text>
                ) : null}
              </View>

              {/* Username Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Username</Text>
                <TextInput
                  style={[
                    styles.textInputField,
                    formErrors.username && styles.textInputFieldDanger,
                  ]}
                  value={usernameInput}
                  onChangeText={(text) => {
                    setUsernameInput(text.replace(/\s+/g, ''));
                    if (formErrors.username) {
                      setFormErrors((prev) => ({ ...prev, username: '' }));
                    }
                  }}
                  placeholder="Enter your username"
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {formErrors.username ? (
                  <Text style={styles.fieldErrorText}>{formErrors.username}</Text>
                ) : null}
              </View>

              {/* Email Address Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <TextInput
                  style={[
                    styles.textInputField,
                    formErrors.email && styles.textInputFieldDanger,
                  ]}
                  value={emailInput}
                  onChangeText={(text) => {
                    setEmailInput(text);
                    if (formErrors.email) {
                      setFormErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  placeholder="Enter your email"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {formErrors.email ? (
                  <Text style={styles.fieldErrorText}>{formErrors.email}</Text>
                ) : null}
              </View>

              {/* Save & Cancel Buttons */}
              <View style={styles.editActionButtonsRow}>
                <TouchableOpacity
                  style={[styles.saveButton, isSaving && styles.buttonDisabled]}
                  onPress={handleSaveProfile}
                  disabled={isSaving}
                  activeOpacity={0.85}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancelEdit}
                  disabled={isSaving}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Quick Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>10</Text>
              <Text style={styles.statLabel}>Chats</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>10</Text>
              <Text style={styles.statLabel}>Contacts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>Online</Text>
              <Text style={styles.statLabel}>Status</Text>
            </View>
          </View>
        </View>

        {/* ── 3. Basic Account Details Card ───────────────────────────────── */}
        <View style={styles.accountCard}>
          <Text style={styles.sectionHeading}>Account Details</Text>

          <View style={styles.detailRow}>
            <View style={styles.detailIconWrapper}>
              <Text style={styles.detailIcon}>🗓️</Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Account Created</Text>
              <Text style={styles.detailValue}>{creationDateFormatted}</Text>
            </View>
          </View>

          <View style={styles.detailDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIconWrapper}>
              <Text style={styles.detailIcon}>🛡️</Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Account Status</Text>
              <View style={styles.statusBadgeRow}>
                <View style={styles.statusGreenDot} />
                <Text style={styles.detailValue}>Active Demo Member</Text>
              </View>
            </View>
          </View>

          <View style={styles.detailDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIconWrapper}>
              <Text style={styles.detailIcon}>🆔</Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>User ID</Text>
              <Text style={styles.detailValue}>
                {user?.id || 'user_alex_morgan'}
              </Text>
            </View>
          </View>

          <View style={styles.detailDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIconWrapper}>
              <Text style={styles.detailIcon}>👤</Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Username</Text>
              <Text style={styles.detailValue}>{displayHandle}</Text>
            </View>
          </View>
        </View>

        {/* ── 4. App Preferences List ─────────────────────────────────────── */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionHeading}>Preferences</Text>
          <View style={styles.settingsList}>
            {settingsItems.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.settingRow,
                  index < settingsItems.length - 1 && styles.settingRowBorder,
                ]}
                onPress={() => handleSettingPress(item.title)}
                activeOpacity={0.7}
              >
                <View style={styles.settingIconWrapper}>
                  <Text style={styles.settingIcon}>{item.icon}</Text>
                </View>
                <View style={styles.settingTextCol}>
                  <Text style={styles.settingTitle}>{item.title}</Text>
                  <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                </View>
                <Text style={styles.settingChevron}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Return to Chats Button */}
        {onBackToChats && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBackToChats}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>← Back to Chats</Text>
          </TouchableOpacity>
        )}

        {/* ── 5. Clearly Visible Logout Button ────────────────────────────── */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutButtonText}>🚪  Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  editHeaderButton: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  editHeaderButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 36,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 8,
  },
  successBannerIcon: {
    fontSize: 16,
    color: '#047857',
    fontWeight: '800',
  },
  successBannerText: {
    fontSize: 13,
    color: '#047857',
    fontWeight: '600',
  },
  userCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarContainer: {
    marginBottom: 12,
  },
  viewModeDetails: {
    alignItems: 'center',
    width: '100%',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
    letterSpacing: -0.4,
  },
  userEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  userHandle: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '700',
    marginBottom: 8,
  },
  userBio: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  editProfileButton: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginBottom: 18,
  },
  editProfileButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  editModeContainer: {
    width: '100%',
    paddingVertical: 8,
    marginBottom: 12,
  },
  editSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  generalErrorBox: {
    backgroundColor: COLORS.dangerLight,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.danger,
    marginBottom: 12,
  },
  generalErrorText: {
    fontSize: 12,
    color: COLORS.danger,
    fontWeight: '600',
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 14,
    width: '100%',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  textInputField: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.text,
  },
  textInputFieldDanger: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerLight,
  },
  fieldErrorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  editActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 8,
  },
  saveButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: '100%',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },
  accountCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 18,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  detailIcon: {
    fontSize: 16,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusGreenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.online,
    marginRight: 6,
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 4,
  },
  settingsSection: {
    marginBottom: 18,
  },
  settingsList: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  settingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  settingIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingIcon: {
    fontSize: 16,
  },
  settingTextCol: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  settingSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  settingChevron: {
    fontSize: 20,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginLeft: 8,
  },
  backButton: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginBottom: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  logoutButton: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.danger,
    marginBottom: 8,
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
