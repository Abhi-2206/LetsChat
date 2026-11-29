import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function WeeklyProgress({
  weeklyStats = {
    days: [],
    totalCompletedThisWeek: 0,
    overallWeeklyRate: 0,
    streakCount: 0,
    totalHabits: 0,
  },
  onViewHistory,
}) {
  const {
    days = [],
    totalCompletedThisWeek = 0,
    overallWeeklyRate = 0,
    streakCount = 0,
  } = weeklyStats;

  return (
    <View style={[styles.card, SHADOWS.sm]}>
      {/* 1. Header with Title & Streak Badge */}
      <View style={styles.headerRow}>
        <View style={styles.headerTextGroup}>
          <Text style={styles.cardTitle}>Weekly Progress</Text>
          <Text style={styles.cardSubtitle}>Monday – Sunday Overview</Text>
        </View>

        <View
          style={[
            styles.streakBadge,
            streakCount > 0 ? styles.streakBadgeActive : styles.streakBadgeInactive,
          ]}
        >
          <Text
            style={[
              styles.streakText,
              streakCount > 0 ? styles.streakTextActive : styles.streakTextInactive,
            ]}
          >
            {streakCount > 0 ? `🔥 ${streakCount} Day Streak` : '🌱 Weekly Tracker'}
          </Text>
        </View>
      </View>

      {/* 2. Simple Bar Chart */}
      <View style={styles.chartContainer}>
        {days.map((item, index) => {
          const barHeightPercentage = Math.max(
            item.percentage,
            item.completedCount > 0 ? 12 : 0
          );

          return (
            <View
              key={index}
              style={[
                styles.dayColumn,
                item.isToday && styles.dayColumnToday,
              ]}
            >
              {/* Count above bar */}
              <Text
                style={[
                  styles.countText,
                  item.completedCount > 0 && styles.countTextActive,
                  item.isToday && styles.countTextToday,
                ]}
              >
                {item.completedCount}
              </Text>

              {/* Vertical Bar Track */}
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${barHeightPercentage}%` },
                    item.isToday && styles.barFillToday,
                  ]}
                />
              </View>

              {/* Day Label */}
              <Text
                style={[
                  styles.dayLabel,
                  item.isToday && styles.dayLabelToday,
                ]}
              >
                {item.dayName}
              </Text>

              {/* Date Number Badge */}
              <View
                style={[
                  styles.dateNumberWrapper,
                  item.isToday && styles.dateNumberWrapperToday,
                ]}
              >
                <Text
                  style={[
                    styles.dateNumberText,
                    item.isToday && styles.dateNumberTextToday,
                  ]}
                >
                  {item.dateNumber}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* 3. Summary Statistics Footer */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{overallWeeklyRate}%</Text>
          <Text style={styles.statLabel}>Weekly Rate</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalCompletedThisWeek}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{streakCount} Days</Text>
          <Text style={styles.statLabel}>Current Streak</Text>
        </View>
      </View>

      {/* 4. Link to Full History Screen */}
      {onViewHistory && (
        <TouchableOpacity
          style={styles.historyLinkRow}
          onPress={onViewHistory}
          activeOpacity={0.7}
        >
          <Text style={styles.historyLinkText}>View Detailed History & Logs →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTextGroup: {
    flex: 1,
    paddingRight: 8,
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
  streakBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  streakBadgeActive: {
    backgroundColor: COLORS.warningLight,
  },
  streakBadgeInactive: {
    backgroundColor: COLORS.primaryLight,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '700',
  },
  streakTextActive: {
    color: '#B45309',
  },
  streakTextInactive: {
    color: COLORS.primaryDark,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingVertical: 10,
    marginBottom: 16,
  },
  dayColumn: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 6,
    borderRadius: 12,
  },
  dayColumnToday: {
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  countText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  countTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  countTextToday: {
    color: COLORS.primaryDark,
  },
  barTrack: {
    width: 16,
    height: 74,
    backgroundColor: COLORS.borderLight,
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 8,
  },
  barFill: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  barFillToday: {
    backgroundColor: COLORS.primaryDark,
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 3,
  },
  dayLabelToday: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  dateNumberWrapper: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNumberWrapperToday: {
    backgroundColor: COLORS.primaryLight,
  },
  dateNumberText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  dateNumberTextToday: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.primaryMuted,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },
  historyLinkRow: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 4,
  },
  historyLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
});
