import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function DailyProgress({ completedCount = 0, totalCount = 0 }) {
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getEncouragementMessage = () => {
    if (totalCount === 0) {
      return '✨ Add your first habit below to start tracking daily progress!';
    }
    if (percentage === 100) {
      return '🎉 Fantastic! You completed all habits today!';
    }
    if (percentage >= 50) {
      return '⚡ More than halfway there! Keep up the momentum!';
    }
    if (percentage > 0) {
      return '🌱 Great start! Keep going to hit your daily goal.';
    }
    return '✨ Ready for a productive day? Complete your first habit!';
  };

  return (
    <View style={[styles.card, SHADOWS.sm]}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.cardTitle}>Daily Progress</Text>
          <Text style={styles.cardSubtitle}>
            {completedCount} of {totalCount} completed
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{percentage}%</Text>
        </View>
      </View>

      {/* Progress Bar Track */}
      <View style={styles.progressBarBackground}>
        <View style={[styles.progressBarFill, { width: `${percentage}%` }]} />
      </View>

      {/* Motivational Subtext */}
      <Text style={styles.encouragementText}>{getEncouragementMessage()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  badge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  progressBarBackground: {
    height: 10,
    backgroundColor: COLORS.borderLight,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 5,
  },
  encouragementText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: '500',
  },
});
