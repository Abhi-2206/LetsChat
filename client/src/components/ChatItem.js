import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import Avatar from './Avatar';

export default function ChatItem({
  conversation,
  onPress,
}) {
  const {
    name = '',
    avatarInitials = '?',
    avatarBg = COLORS.primaryLight,
    avatarColor = COLORS.primaryDark,
    lastMessage = '',
    timestamp = '',
    unreadCount = 0,
    isOnline = false,
  } = conversation;

  const hasUnread = unreadCount > 0;

  return (
    <TouchableOpacity
      style={[styles.container, hasUnread && styles.containerUnread]}
      onPress={() => onPress && onPress(conversation)}
      activeOpacity={0.7}
    >
      {/* 1. Contact Avatar with Status */}
      <View style={styles.avatarWrapper}>
        <Avatar
          initials={avatarInitials}
          size={52}
          backgroundColor={avatarBg}
          textColor={avatarColor}
          isOnline={isOnline}
          showStatus={true}
        />
      </View>

      {/* 2. Message Content Area */}
      <View style={styles.contentColumn}>
        {/* Name and Timestamp Row */}
        <View style={styles.headerRow}>
          <Text style={[styles.contactName, hasUnread && styles.contactNameUnread]} numberOfLines={1}>
            {name}
          </Text>
          <Text style={[styles.timestamp, hasUnread && styles.timestampUnread]}>
            {timestamp}
          </Text>
        </View>

        {/* Last Message and Unread Indicator Row */}
        <View style={styles.messageRow}>
          <Text
            style={[styles.lastMessage, hasUnread && styles.lastMessageUnread]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {lastMessage}
          </Text>

          {hasUnread && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  containerUnread: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.primaryLight,
  },
  avatarWrapper: {
    marginRight: 14,
  },
  contentColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
    letterSpacing: -0.2,
  },
  contactNameUnread: {
    fontWeight: '700',
    color: COLORS.text,
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  timestampUnread: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastMessage: {
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
    marginRight: 8,
    lineHeight: 18,
  },
  lastMessageUnread: {
    color: COLORS.text,
    fontWeight: '600',
  },
  unreadBadge: {
    backgroundColor: COLORS.primary,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
});
