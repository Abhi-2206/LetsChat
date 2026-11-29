import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import {
  loadHabits,
  getCompletedHabitsForDate,
  getHabitHistoryGrouped,
} from '../utils/habitStorage';
import {
  formatDateKey,
  getTodayDateString,
  formatDisplayDate,
  getRecentDays,
  parseDateKey,
} from '../utils/dateUtils';

export default function HistoryScreen({ onNavigateToHome }) {
  const [habits, setHabits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [recentDaysList, setRecentDaysList] = useState([]);

  // Load habits from AsyncStorage
  const refreshHabits = async () => {
    try {
      const data = await loadHabits();
      setHabits(data);
      setRecentDaysList(getRecentDays(14));
    } catch (err) {
      console.error('Error loading habits in HistoryScreen:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshHabits();
  }, []);

  const todayStr = getTodayDateString();
  const isTodaySelected = selectedDate === todayStr;

  // Navigate to previous day
  const handlePrevDay = () => {
    const cur = parseDateKey(selectedDate);
    cur.setDate(cur.getDate() - 1);
    setSelectedDate(formatDateKey(cur));
  };

  // Navigate to next day (cannot go past today)
  const handleNextDay = () => {
    if (isTodaySelected) return;
    const cur = parseDateKey(selectedDate);
    cur.setDate(cur.getDate() + 1);
    setSelectedDate(formatDateKey(cur));
  };

  const completedOnSelectedDate = getCompletedHabitsForDate(habits, selectedDate);
  const groupedHistory = getHabitHistoryGrouped(habits);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Habit History</Text>
        <Text style={styles.headerSubtitle}>
          Review completed habits across previous dates
        </Text>
      </View>

      {/* 2. Date Navigation Controls */}
      <View style={[styles.dateNavCard, SHADOWS.sm]}>
        <View style={styles.dateNavHeader}>
          <TouchableOpacity
            style={styles.navArrowButton}
            onPress={handlePrevDay}
            activeOpacity={0.7}
          >
            <Text style={styles.navArrowText}>‹ Prev</Text>
          </TouchableOpacity>

          <View style={styles.dateDisplayGroup}>
            <Text style={styles.selectedDateText}>
              {formatDisplayDate(selectedDate)}
            </Text>
            {isTodaySelected ? (
              <View style={styles.todayPill}>
                <Text style={styles.todayPillText}>TODAY</Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => setSelectedDate(todayStr)}
                activeOpacity={0.7}
              >
                <Text style={styles.jumpToTodayText}>Jump to Today</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.navArrowButton,
              isTodaySelected && styles.navArrowButtonDisabled,
            ]}
            onPress={handleNextDay}
            disabled={isTodaySelected}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.navArrowText,
                isTodaySelected && styles.navArrowTextDisabled,
              ]}
            >
              Next ›
            </Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal Quick Date Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.datePillsContainer}
        >
          {recentDaysList.map((dayItem) => {
            const isSelected = dayItem.dateStr === selectedDate;
            const hasCompletions = habits.some(
              (h) => h.completedDates && h.completedDates.includes(dayItem.dateStr)
            );

            return (
              <TouchableOpacity
                key={dayItem.dateStr}
                style={[
                  styles.dayPill,
                  isSelected && styles.dayPillSelected,
                ]}
                onPress={() => setSelectedDate(dayItem.dateStr)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.dayPillName,
                    isSelected && styles.dayPillNameSelected,
                  ]}
                >
                  {dayItem.dayName}
                </Text>
                <Text
                  style={[
                    styles.dayPillNumber,
                    isSelected && styles.dayPillNumberSelected,
                  ]}
                >
                  {dayItem.dateNumber}
                </Text>
                {hasCompletions && (
                  <View
                    style={[
                      styles.completionDot,
                      isSelected && styles.completionDotSelected,
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 3. Completed Habits on Selected Date */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>
          Completed on {formatDisplayDate(selectedDate)}
        </Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>
            {completedOnSelectedDate.length} Completed
          </Text>
        </View>
      </View>

      {completedOnSelectedDate.length === 0 ? (
        <View style={[styles.emptyCard, SHADOWS.sm]}>
          <Text style={styles.emptyIcon}>🌱</Text>
          <Text style={styles.emptyTitle}>No habits completed</Text>
          <Text style={styles.emptySubtitle}>
            {isTodaySelected
              ? "You haven't completed any habits today yet. Complete your daily habits from the Home dashboard!"
              : `No habits were marked as completed on ${formatDisplayDate(selectedDate)}.`}
          </Text>
          {isTodaySelected && onNavigateToHome && (
            <TouchableOpacity
              style={styles.homeButton}
              onPress={onNavigateToHome}
              activeOpacity={0.8}
            >
              <Text style={styles.homeButtonText}>← Go to Dashboard</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.habitsList}>
          {completedOnSelectedDate.map((habit) => (
            <View key={habit.id} style={[styles.habitCard, SHADOWS.sm]}>
              <View style={styles.habitIconBox}>
                <Text style={styles.habitIconText}>{habit.icon || '✨'}</Text>
              </View>
              <View style={styles.habitInfo}>
                <Text style={styles.habitTitle}>{habit.title}</Text>
                <Text style={styles.habitMeta}>
                  {habit.target} {habit.category ? `• ${habit.category}` : ''}
                </Text>
              </View>
              <View style={styles.donePill}>
                <Text style={styles.donePillText}>✓ Done</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* 4. Complete History Log Grouped By Date */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Historical Completion Log</Text>
      </View>

      {groupedHistory.length === 0 ? (
        <View style={[styles.emptyCard, SHADOWS.sm]}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyTitle}>No history records yet</Text>
          <Text style={styles.emptySubtitle}>
            Completed habits will be logged here automatically as you track them.
          </Text>
        </View>
      ) : (
        groupedHistory.map((group) => (
          <View key={group.dateStr} style={[styles.groupCard, SHADOWS.sm]}>
            <View style={styles.groupHeader}>
              <Text style={styles.groupDate}>{group.displayDate}</Text>
              <Text style={styles.groupCount}>
                {group.completedCount} {group.completedCount === 1 ? 'habit' : 'habits'}
              </Text>
            </View>
            <View style={styles.groupHabitsList}>
              {group.habits.map((h) => (
                <View key={h.id} style={styles.groupHabitRow}>
                  <Text style={styles.groupHabitIcon}>{h.icon || '✨'}</Text>
                  <Text style={styles.groupHabitTitle}>{h.title}</Text>
                  <Text style={styles.groupHabitCheck}>✓</Text>
                </View>
              ))}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dateNavCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  dateNavHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navArrowButton: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.borderLight,
  },
  navArrowButtonDisabled: {
    opacity: 0.35,
  },
  navArrowText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  navArrowTextDisabled: {
    color: COLORS.textMuted,
  },
  dateDisplayGroup: {
    alignItems: 'center',
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.2,
    marginBottom: 3,
  },
  todayPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  todayPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  jumpToTodayText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
    textDecorationLine: 'underline',
  },
  datePillsContainer: {
    gap: 8,
    paddingVertical: 4,
  },
  dayPill: {
    width: 46,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  dayPillName: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: 2,
  },
  dayPillNameSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  dayPillNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  dayPillNumberSelected: {
    color: COLORS.white,
    fontWeight: '800',
  },
  completionDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    marginTop: 4,
  },
  completionDotSelected: {
    backgroundColor: COLORS.white,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.2,
    flex: 1,
  },
  countBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
    fontWeight: '400',
  },
  homeButton: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    height: 42,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  habitsList: {
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  habitIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  habitIconText: {
    fontSize: 20,
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  habitMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  donePill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  donePillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  groupCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  groupDate: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  groupCount: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  groupHabitsList: {
    gap: 8,
  },
  groupHabitRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupHabitIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  groupHabitTitle: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
    flex: 1,
  },
  groupHabitCheck: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
