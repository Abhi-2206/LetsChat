import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { COLORS } from '../constants/theme';
import Avatar from '../components/Avatar';
import { CURRENT_USER } from '../data/conversations';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen({ onBackToChats }) {
  const { user, logout } = useAuth();

  // Use logged-in user's name/initials if available, fall back to sample data
  const displayName = user?.fullName || CURRENT_USER.name;
  const displayHandle = user?.email ? `@${user.email.split('@')[0]}` : CURRENT_USER.handle;
  const displayInitials = user?.avatarInitials || CURRENT_USER.avatarInitials;

  const handleSettingPress = (title) => {
    const msg = `${title} settings will be configurable in future updates.`;
    if (Platform.OS === 'web') {
      window.alert(msg);
    } else {
      Alert.alert(title, msg, [{ text: 'OK' }]);
    }
  };

  const handleLogout = () => {
    const doLogout = () => logout();
    if (Platform.OS === 'web') {
      if (window.confirm('Sign out of MiniChat?')) doLogout();
    } else {
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out of MiniChat?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: doLogout },
        ]
      );
    }
  };

  const settingsItems = [
    { id: '1', title: 'Active Status', subtitle: 'Turned on', icon: '🟢' },
    { id: '2', title: 'Notifications & Sounds', subtitle: 'Push notifications active', icon: '🔔' },
    { id: '3', title: 'Privacy & Security', subtitle: 'End-to-end encryption ready', icon: '🔒' },
    { id: '4', title: 'Appearance & Theme', subtitle: 'Messenger Blue (Light)', icon: '🎨' },
    { id: '5', title: 'Help & Feedback', subtitle: 'MiniChat Support', icon: '💬' },
  ];

  return (
    <View style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarContainer}>
            <Avatar
              initials={displayInitials}
              size={84}
              backgroundColor={CURRENT_USER.avatarBg}
              textColor={COLORS.white}
              isOnline={true}
              showStatus={true}
            />
          </View>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userHandle}>{displayHandle}</Text>
          <Text style={styles.userBio}>{CURRENT_USER.bio}</Text>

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

        {/* Settings Group */}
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

        {/* Return Button */}
        {onBackToChats && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBackToChats}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>← Back to Chats</Text>
          </TouchableOpacity>
        )}

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutButtonText}>🚪  Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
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
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  userCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 20,
  },
  avatarContainer: {
    marginBottom: 12,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },
  userHandle: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  userBio: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 18,
    paddingHorizontal: 12,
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
  settingsSection: {
    marginBottom: 20,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
    paddingHorizontal: 6,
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
