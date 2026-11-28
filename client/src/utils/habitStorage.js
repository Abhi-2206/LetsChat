import AsyncStorage from '@react-native-async-storage/async-storage';

const HABITS_STORAGE_KEY = '@habit_monitor_habits';

/**
 * Initial sample habits used on first launch or when storage is empty.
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
 * Returns stored habits or default habits if none exist yet.
 */
export const loadHabits = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
    if (jsonValue != null) {
      return JSON.parse(jsonValue);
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
  } catch (error) {
    console.error('Error saving habits to AsyncStorage:', error);
  }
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
    console.error('Error resetting habits:', error);
    return DEFAULT_HABITS;
  }
};
