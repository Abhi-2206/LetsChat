import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function WeeklyProgress({
  days = [
    { day: 'Mon', completed: true, count: 4 },
    { day: 'Tue', completed: true, count: 4 },
    { day: 'Wed', completed: true, count: 3 },
    { day: 'Thu', completed: true, count: 4 },
    { day: 'Fri', completed: true, count: 4 },
    { day: 'Sat', completed: true, count: 3, isToday: true },
    { day: 'Sun', completed: false, count: 0 },
  ],
  completionRate = '86%',
  streakCount = 6,
}) {
  return (
    <View style={[styles.card, SHADOWS.sm]}>
      {/* Card Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.cardTitle}>Weekly Progress</Text>
          <Text style={styles.cardSubtitle}>Past 7 days performance</Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>🔥 {streakCount} Days Streak</Text>
        </View>
      </View>

      {/* 7 Days Row */}
      <View style={styles.daysRow}>
        {days.map((item, index) => (
          <View key={index} style={styles.dayCol}>
            <View
              style={[
                styles.dayCircle,
                item.completed && styles.dayCircleCompleted,
                item.isToday && styles.dayCircleToday,
              ]}
            >
              {item.completed ? (
                <Text style={styles.dayCircleCheck}>✓</Text>
              ) : (
                <Text
                  style={[
                    styles.dayCircleText,
                    item.isToday && styles.dayCircleTodayText,
                  ]}
                >
                  -
                </Text>
              )}
            </View>
            <Text
              style={[
                styles.dayLabel,
                item.isToday && styles.dayLabelToday,
              ]}
            >
              {item.day}
            </Text>
          </View>
        ))}
      </View>

      {/* Weekly Stats Summary Footer */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{completionRate}</Text>
          <Text style={styles.statLabel}>Success Rate</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>22</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>+12%</Text>
          <Text style={styles.statLabel}>vs Last Week</Text>
        </View>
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
    marginBottom: 28,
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
  streakBadge: {
    backgroundColor: '#FEF3C7', // Warm amber highlight
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 16,
  },
  dayCol: {
    alignItems: 'center',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  dayCircleCompleted: {
    backgroundColor: COLORS.primary,
  },
  dayCircleToday: {
    borderWidth: 2,
    borderColor: COLORS.primaryDark,
  },
  dayCircleCheck: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: 'bold',
  },
  dayCircleText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  dayCircleTodayText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  dayLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dayLabelToday: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.primaryMuted,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },
});
