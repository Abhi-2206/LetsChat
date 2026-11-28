import AsyncStorage from '@react-native-async-storage/async-storage';

const HABITS_STORAGE_KEY = '@habit_monitor_habits';

/**
 * Initial sample habits seeded on first launch if storage is empty.
 */
export const DEFAULT_HABITS = [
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

/**
 * Load habits from local AsyncStorage.
 * Returns stored habits, or seeds DEFAULT_HABITS on first app launch.
 */
export const loadHabits = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
    if (jsonValue !== null) {
      const parsed = JSON.parse(jsonValue);
      return Array.isArray(parsed) ? parsed : [];
    }
    // First time launch: save and return default habits
    await saveHabits(DEFAULT_HABITS);
    return DEFAULT_HABITS;
  } catch (error) {
    console.error('Error loading habits from AsyncStorage:', error);
    return DEFAULT_HABITS;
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
  const newHabit = {
    id: Date.now().toString(),
    title: habitData.title.trim(),
    target: habitData.target ? habitData.target.trim() : 'Daily goal',
    category: habitData.category ? habitData.category.trim() : 'General',
    icon: habitData.icon || '✨',
    completed: false,
    createdAt: new Date().toISOString(),
  };

  const updatedHabits = [newHabit, ...currentHabits];
  await saveHabits(updatedHabits);
  return updatedHabits;
};

/**
 * Delete a habit by ID and persist to AsyncStorage.
 */
export const deleteHabit = async (currentHabits, id) => {
  const updatedHabits = currentHabits.filter((h) => h.id !== id);
  await saveHabits(updatedHabits);
  return updatedHabits;
};

/**
 * Toggle a habit's completed status and persist to AsyncStorage.
 */
export const toggleHabit = async (currentHabits, id) => {
  const updatedHabits = currentHabits.map((habit) =>
    habit.id === id ? { ...habit, completed: !habit.completed } : habit
  );
  await saveHabits(updatedHabits);
  return updatedHabits;
};

/**
 * Clear stored habits and reset back to defaults.
 */
export const resetHabitsToDefault = async () => {
  try {
    await AsyncStorage.removeItem(HABITS_STORAGE_KEY);
    await saveHabits(DEFAULT_HABITS);
    return DEFAULT_HABITS;
  } catch (error) {
    console.error('Error resetting habits to default:', error);
    return DEFAULT_HABITS;
  }
};
