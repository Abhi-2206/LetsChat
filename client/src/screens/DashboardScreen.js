import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../constants/theme';
import Header from '../components/Header';
import DailyProgress from '../components/DailyProgress';
import HabitItem from '../components/HabitItem';
import WeeklyProgress from '../components/WeeklyProgress';
import EmptyState from '../components/EmptyState';
import AddHabitModal from '../components/AddHabitModal';
import {
  loadHabits,
  addHabit,
  deleteHabit,
  toggleHabit,
  resetHabitsToDefault,
  getWeeklyProgressStats,
} from '../utils/habitStorage';
import { formatDisplayDate } from '../utils/dateUtils';

export default function DashboardScreen({ onNavigateToTab }) {
  const [habits, setHabits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // 1. Load persisted habits from AsyncStorage on mount
  useEffect(() => {
    let isMounted = true;
    const fetchHabits = async () => {
      try {
        const storedHabits = await loadHabits();
        if (isMounted) {
          setHabits(storedHabits);
        }
      } catch (error) {
        console.error('Failed to load habits on mount:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchHabits();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Toggle habit completion for today
  const handleToggleHabit = async (id) => {
    const updated = await toggleHabit(habits, id);
    setHabits(updated);
  };

  // 3. Add new habit
  const handleAddHabit = async (habitData) => {
    const updated = await addHabit(habits, habitData);
    setHabits(updated);
  };

  // 4. Delete existing habit with confirmation
  const handleDeleteHabit = (id, habitTitle) => {
    const confirmDelete = async () => {
      const updated = await deleteHabit(habits, id);
      setHabits(updated);
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Delete habit "${habitTitle}"?`)) {
        confirmDelete();
      }
    } else {
      Alert.alert(
        'Delete Habit',
        `Are you sure you want to delete "${habitTitle}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: confirmDelete,
          },
        ]
      );
    }
  };

  // 5. Reset to sample habits helper
  const handleResetSampleHabits = async () => {
    const defaults = await resetHabitsToDefault();
    setHabits(defaults);
  };

  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;

  // Calculate real weekly statistics from current habits & completion history
  const weeklyStats = getWeeklyProgressStats(habits);

  return (
    <View style={styles.mainWrapper}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Welcome Header */}
        <Header
          greeting="Good morning!"
          userName="Alex"
          date={formatDisplayDate(new Date())}
        />

        {/* 2. Daily Progress Bar Card */}
        <DailyProgress
          completedCount={completedCount}
          totalCount={totalCount}
        />

        {/* 3. Today's Habits Section Header */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleGroup}>
            <Text style={styles.sectionTitle}>Today's Habits</Text>
            {totalCount > 0 ? (
              <View style={styles.counterBadge}>
                <Text style={styles.counterBadgeText}>
                  {completedCount}/{totalCount}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Quick Add Habit Button */}
          <TouchableOpacity
            style={styles.addHabitButton}
            onPress={() => setIsAddModalOpen(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.addHabitButtonText}>+ Add Habit</Text>
          </TouchableOpacity>
        </View>

        {/* 4. Habits List or Loading / Empty State */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading your habits...</Text>
          </View>
        ) : habits.length === 0 ? (
          <EmptyState
            onAddHabit={() => setIsAddModalOpen(true)}
            onResetSampleHabits={handleResetSampleHabits}
          />
        ) : (
          <View style={styles.habitsList}>
            {habits.map((habit) => (
              <HabitItem
                key={habit.id}
                habit={habit}
                onToggle={handleToggleHabit}
                onDelete={handleDeleteHabit}
              />
            ))}
          </View>
        )}

        {/* 5. Weekly Progress Statistics Card (Dynamic Bar Chart) */}
        <WeeklyProgress
          weeklyStats={weeklyStats}
          onViewHistory={
            onNavigateToTab ? () => onNavigateToTab('history') : undefined
          }
        />
      </ScrollView>

      {/* 6. Add Habit Modal */}
      <AddHabitModal
        visible={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddHabit={handleAddHabit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainWrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingBottom: 28,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 14,
    marginTop: 4,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  counterBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  counterBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  addHabitButton: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHabitButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  habitsList: {
    marginBottom: 16,
  },
  loadingContainer: {
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
