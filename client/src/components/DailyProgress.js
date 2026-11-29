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
      return '⚡ More than halfway there! Keep up the great momentum.';
    }
    if (percentage > 0) {
      return '🌱 Great start! Complete your remaining habits today.';
    }
    return '✨ Ready for a productive day? Complete your first habit!';
  };

  return (
    <View style={[styles.card, SHADOWS.sm]}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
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

      {/* Status Footer */}
      <View style={styles.footerRow}>
        <Text style={styles.encouragementText}>{getEncouragementMessage()}</Text>
      </View>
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
  titleGroup: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  badge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.2,
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: COLORS.borderLight,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 6,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  encouragementText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: '600',
    lineHeight: 16,
  },
});
