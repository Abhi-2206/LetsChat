import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { COLORS } from '../constants/theme';
import Header from '../components/Header';
import DailyProgress from '../components/DailyProgress';
import HabitItem from '../components/HabitItem';
import WeeklyProgress from '../components/WeeklyProgress';

const INITIAL_HABITS = [
  {
    id: '1',
    title: 'Drink Water',
    target: '2.5 Liters',
    category: 'Health',
    icon: '💧',
    completed: true,
  },
  {
    id: '2',
    title: 'Morning Exercise',
    target: '30 Minutes',
    category: 'Fitness',
    icon: '🏃',
    completed: true,
  },
  {
    id: '3',
    title: 'Read 20 Minutes',
    target: '1 Chapter',
    category: 'Mindset',
    icon: '📖',
    completed: false,
  },
  {
    id: '4',
    title: 'Meditate',
    target: '10 Minutes',
    category: 'Wellness',
    icon: '🧘',
    completed: false,
  },
];

export default function DashboardScreen() {
  const [habits, setHabits] = useState(INITIAL_HABITS);

  // Toggle habit completed status
  const handleToggleHabit = (id) => {
    setHabits((prevHabits) =>
      prevHabits.map((habit) =>
        habit.id === id ? { ...habit, completed: !habit.completed } : habit
      )
    );
  };

  const completedCount = habits.filter((habit) => habit.completed).length;
  const totalCount = habits.length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Welcome Header */}
      <Header
        greeting="Good morning!"
        userName="Alex"
        date="Saturday, Nov 28"
      />

      {/* 2. Daily Progress Bar Card */}
      <DailyProgress
        completedCount={completedCount}
        totalCount={totalCount}
      />

      {/* 3. Today's Habits Section */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Today's Habits</Text>
        <View style={styles.counterBadge}>
          <Text style={styles.counterBadgeText}>
            {completedCount}/{totalCount}
          </Text>
        </View>
      </View>

      {/* 4. Habit Items List with Checkboxes */}
      <View style={styles.habitsList}>
        {habits.map((habit) => (
          <HabitItem
            key={habit.id}
            habit={habit}
            onToggle={handleToggleHabit}
          />
        ))}
      </View>

      {/* 5. Weekly Progress Statistics Card */}
      <WeeklyProgress
        completionRate="86%"
        streakCount={6}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingBottom: 24,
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
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  counterBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  counterBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  habitsList: {
    marginBottom: 16,
  },
});
