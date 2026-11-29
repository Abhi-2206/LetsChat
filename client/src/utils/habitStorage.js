import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  formatDateKey,
  getTodayDateString,
  formatDisplayDate,
  getCurrentWeekDates,
  calculateStreak,
} from './dateUtils';

const HABITS_STORAGE_KEY = '@habit_monitor_habits';

/**
 * Helper to generate relative date strings for initial sample data.
 */
const getRelativeDateKey = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatDateKey(d);
};

const todayStr = getTodayDateString();
const yesterdayStr = getRelativeDateKey(1);
const twoDaysAgoStr = getRelativeDateKey(2);
const threeDaysAgoStr = getRelativeDateKey(3);
const fourDaysAgoStr = getRelativeDateKey(4);

/**
 * Initial sample habits seeded on first launch if storage is empty.
 * Pre-populated with historical completions so weekly charts and history have initial data.
 */
export const DEFAULT_HABITS = [
  {
    id: '1',
    title: 'Drink Water',
    target: '2.5 Liters',
    category: 'Health',
    icon: '💧',
    completedDates: [todayStr, yesterdayStr, twoDaysAgoStr, threeDaysAgoStr],
    completed: true,
  },
  {
    id: '2',
    title: 'Morning Exercise',
    target: '30 Minutes',
    category: 'Fitness',
    icon: '🏃',
    completedDates: [todayStr, yesterdayStr, threeDaysAgoStr],
    completed: true,
  },
  {
    id: '3',
    title: 'Read 20 Minutes',
    target: '1 Chapter',
    category: 'Mindset',
    icon: '📖',
    completedDates: [yesterdayStr, twoDaysAgoStr, fourDaysAgoStr],
    completed: false,
  },
  {
    id: '4',
    title: 'Meditate',
    target: '10 Minutes',
    category: 'Wellness',
    icon: '🧘',
    completedDates: [twoDaysAgoStr, threeDaysAgoStr],
    completed: false,
  },
];

/**
 * Normalizes habit objects ensuring completedDates array and today's completed boolean exist.
 */
const normalizeHabit = (habit) => {
  const currentTodayStr = getTodayDateString();
  let dates = Array.isArray(habit.completedDates) ? habit.completedDates : [];

  // Migration fallback: if completedDates wasn't present but boolean completed was true
  if (dates.length === 0 && habit.completed === true) {
    dates = [currentTodayStr];
  }

  // Deduplicate dates
  const uniqueDates = Array.from(new Set(dates));

  return {
    ...habit,
    completedDates: uniqueDates,
    completed: uniqueDates.includes(currentTodayStr),
  };
};

/**
 * Load habits from local AsyncStorage.
 * Returns stored habits or seeds DEFAULT_HABITS on first app launch.
 */
export const loadHabits = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
    if (jsonValue !== null) {
      const parsed = JSON.parse(jsonValue);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeHabit);
      }
      return [];
    }
    // First time launch: save and return default habits
    await saveHabits(DEFAULT_HABITS);
    return DEFAULT_HABITS.map(normalizeHabit);
  } catch (error) {
    console.error('Error loading habits from AsyncStorage:', error);
    return DEFAULT_HABITS.map(normalizeHabit);
  }
};

/**
 * Save habits array to local AsyncStorage.
 */
export const saveHabits = async (habits) => {
  try {
    const jsonValue = JSON.stringify(habits);
    await AsyncStorage.setItem(HABITS_STORAGE_KEY, jsonValue);
    return true;
  } catch (error) {
    console.error('Error saving habits to AsyncStorage:', error);
    return false;
  }
};

/**
 * Add a new habit and persist to AsyncStorage.
 */
export const addHabit = async (currentHabits, habitData) => {
  const currentTodayStr = getTodayDateString();
  const newHabit = {
    id: Date.now().toString(),
    title: habitData.title.trim(),
    target: habitData.target ? habitData.target.trim() : 'Daily goal',
    category: habitData.category ? habitData.category.trim() : 'General',
    icon: habitData.icon || '✨',
    completedDates: [],
    completed: false,
    createdAt: new Date().toISOString(),
  };

  const updatedHabits = [newHabit, ...currentHabits].map(normalizeHabit);
  await saveHabits(updatedHabits);
  return updatedHabits;
};

/**
 * Delete a habit by ID and persist to AsyncStorage.
 */
export const deleteHabit = async (currentHabits, id) => {
  const updatedHabits = currentHabits.filter((h) => h.id !== id).map(normalizeHabit);
  await saveHabits(updatedHabits);
  return updatedHabits;
};

/**
 * Toggle a habit's completed status for a given date (defaults to today).
 * Updates historical record and prevents duplicate entries.
 */
export const toggleHabit = async (currentHabits, id, targetDate = getTodayDateString()) => {
  const currentTodayStr = getTodayDateString();

  const updatedHabits = currentHabits.map((habit) => {
    if (habit.id !== id) return normalizeHabit(habit);

    const existingDates = Array.isArray(habit.completedDates)
      ? [...habit.completedDates]
      : [];
    const isCompletedOnDate = existingDates.includes(targetDate);

    let nextDates;
    if (isCompletedOnDate) {
      // Uncomplete: remove date from list
      nextDates = existingDates.filter((d) => d !== targetDate);
    } else {
      // Complete: add date without duplicates
      nextDates = Array.from(new Set([...existingDates, targetDate]));
    }

    return {
      ...habit,
      completedDates: nextDates,
      completed: nextDates.includes(currentTodayStr),
    };
  });

  await saveHabits(updatedHabits);
  return updatedHabits;
};

/**
 * Get completed habits for a specific date string ('YYYY-MM-DD').
 */
export const getCompletedHabitsForDate = (habits = [], targetDate = getTodayDateString()) => {
  return habits.filter(
    (h) => Array.isArray(h.completedDates) && h.completedDates.includes(targetDate)
  );
};

/**
 * Get all habit completion records grouped by date in descending order.
 */
export const getHabitHistoryGrouped = (habits = []) => {
  const dateMap = {};

  habits.forEach((habit) => {
    const dates = habit.completedDates || [];
    dates.forEach((dateStr) => {
      if (!dateMap[dateStr]) {
        dateMap[dateStr] = [];
      }
      dateMap[dateStr].push(habit);
    });
  });

  // Sort dates newest to oldest
  const sortedDates = Object.keys(dateMap).sort((a, b) => b.localeCompare(a));

  return sortedDates.map((dateStr) => ({
    dateStr,
    displayDate: formatDisplayDate(dateStr),
    habits: dateMap[dateStr],
    completedCount: dateMap[dateStr].length,
  }));
};

/**
 * Calculate weekly statistics and bar chart data for the current Monday–Sunday week.
 */
export const getWeeklyProgressStats = (habits = []) => {
  const weekDates = getCurrentWeekDates();
  const totalHabits = habits.length;

  let totalCompletedThisWeek = 0;

  const daysData = weekDates.map((day) => {
    const completedOnDay = habits.filter(
      (h) => Array.isArray(h.completedDates) && h.completedDates.includes(day.dateStr)
    );
    const count = completedOnDay.length;
    totalCompletedThisWeek += count;

    const ratio = totalHabits > 0 ? count / totalHabits : 0;
    const percentage = Math.round(ratio * 100);

    return {
      ...day,
      completedCount: count,
      totalHabits,
      percentage,
      ratio,
    };
  });

  // Total possible completions this week = active habits * 7
  const maxPossible = totalHabits * 7;
  const overallWeeklyRate =
    maxPossible > 0 ? Math.round((totalCompletedThisWeek / maxPossible) * 100) : 0;

  const streakCount = calculateStreak(habits);

  return {
    days: daysData,
    totalCompletedThisWeek,
    overallWeeklyRate,
    streakCount,
    totalHabits,
  };
};

/**
 * Reset stored habits back to default sample data.
 */
export const resetHabitsToDefault = async () => {
  try {
    await AsyncStorage.removeItem(HABITS_STORAGE_KEY);
    await saveHabits(DEFAULT_HABITS);
    return DEFAULT_HABITS.map(normalizeHabit);
  } catch (error) {
    console.error('Error resetting habits to default:', error);
    return DEFAULT_HABITS.map(normalizeHabit);
  }
};
