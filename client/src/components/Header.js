import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/theme';

export default function Header({
  greeting = 'Good morning!',
  userName = 'Alex',
  date = 'Today, Nov 28',
}) {
  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.greeting}>{greeting} ☀️</Text>
        <Text style={styles.userName}>{userName}</Text>
        <Text style={styles.dateText}>{date}</Text>
      </View>
      <View style={styles.avatarContainer}>
        <Text style={styles.avatarText}>
          {userName.slice(0, 2).toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  textContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  dateText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
});
