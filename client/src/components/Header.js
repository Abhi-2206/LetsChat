import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import Avatar from './Avatar';

export default function Header({
  title = 'MiniChat',
  subtitle = '5 friends online',
  currentUser = {
    avatarInitials: 'AM',
    avatarBg: COLORS.primaryLight,
    avatarColor: COLORS.primaryDark,
    isOnline: true,
  },
  onPressProfile,
  onPressNewChat,
}) {
  return (
    <View style={styles.container}>
      {/* MiniChat Brand Logo & Title */}
      <View style={styles.brandContainer}>
        <View style={styles.brandIconWrapper}>
          <Text style={styles.brandIconText}>💬</Text>
        </View>
        <View style={styles.titleColumn}>
          <Text style={styles.titleText}>{title}</Text>
          {subtitle ? (
            <View style={styles.subtitleRow}>
              <View style={styles.onlinePulseDot} />
              <Text style={styles.subtitleText}>{subtitle}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Right Controls: New Chat Action & User Avatar */}
      <View style={styles.actionsContainer}>
        {onPressNewChat && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onPressNewChat}
            activeOpacity={0.7}
            accessibilityLabel="New Chat"
          >
            <Text style={styles.actionButtonIcon}>✏️</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={onPressProfile}
          activeOpacity={0.8}
          accessibilityLabel="My Profile"
        >
          <Avatar
            initials={currentUser.avatarInitials || 'ME'}
            size={42}
            backgroundColor={currentUser.avatarBg || COLORS.primaryLight}
            textColor={currentUser.avatarColor || COLORS.primaryDark}
            isOnline={currentUser.isOnline}
            showStatus={true}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1.5,
    borderColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  brandIconText: {
    fontSize: 20,
  },
  titleColumn: {
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  onlinePulseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.online,
    marginRight: 5,
  },
  subtitleText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonIcon: {
    fontSize: 16,
  },
});
