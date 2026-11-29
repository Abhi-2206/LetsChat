/**
 * Date utility helpers for HabitMonitor.
 * Handles Monday–Sunday week calculations, date formatting, and streak counting.
 */

/**
 * Format a Date object into a local 'YYYY-MM-DD' string.
 */
export const formatDateKey = (date = new Date()) => {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get today's date formatted as 'YYYY-MM-DD'.
 */
export const getTodayDateString = () => formatDateKey(new Date());

/**
 * Safely parse a 'YYYY-MM-DD' string into a local Date object.
 */
export const parseDateKey = (dateStr) => {
  if (!dateStr) return new Date();
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
};

/**
 * Format a date string or Date object into human-readable text.
 * e.g., 'Today, Nov 29', 'Yesterday, Nov 28', or 'Friday, Nov 27'
 */
export const formatDisplayDate = (dateOrStr) => {
  const targetDate = typeof dateOrStr === 'string' ? parseDateKey(dateOrStr) : dateOrStr;
  const targetStr = formatDateKey(targetDate);
  const todayStr = getTodayDateString();

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDateKey(yesterday);

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const dayNames = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday',
    'Thursday', 'Friday', 'Saturday',
  ];

  const month = monthNames[targetDate.getMonth()];
  const dayNum = targetDate.getDate();
  const dayOfWeek = dayNames[targetDate.getDay()];

  if (targetStr === todayStr) {
    return `Today, ${month} ${dayNum}`;
  }
  if (targetStr === yesterdayStr) {
    return `Yesterday, ${month} ${dayNum}`;
  }
  return `${dayOfWeek}, ${month} ${dayNum}`;
};

/**
 * Returns an array of 7 day objects for the current week (Monday to Sunday).
 */
export const getCurrentWeekDates = (baseDate = new Date()) => {
  const d = baseDate instanceof Date ? baseDate : new Date(baseDate);
  const dayOfWeek = d.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  // Calculate distance to Monday
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diffToMonday);

  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayStr = getTodayDateString();
  const todayDate = parseDateKey(todayStr);

  const week = [];
  for (let i = 0; i < 7; i++) {
    const curDate = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const dateStr = formatDateKey(curDate);
    const isToday = dateStr === todayStr;
    const isFuture = curDate.getTime() > todayDate.getTime();

    week.push({
      dayName: dayLabels[i],
      dateNumber: curDate.getDate(),
      dateStr,
      isToday,
      isFuture,
    });
  }

  return week;
};

/**
 * Returns an array of the past N days leading up to today (for date selector carousel).
 */
export const getRecentDays = (count = 14) => {
  const today = new Date();
  const list = [];
  const dayShortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = formatDateKey(d);

    list.push({
      dateStr,
      dayName: dayShortNames[d.getDay()],
      dateNumber: d.getDate(),
      isToday: i === 0,
    });
  }
  return list;
};

/**
 * Calculate consecutive day streak up to today.
 */
export const calculateStreak = (habits = []) => {
  if (!habits || habits.length === 0) return 0;

  const todayStr = getTodayDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDateKey(yesterday);

  // Check which dates have at least one completed habit
  const datesWithCompletions = new Set();
  habits.forEach((h) => {
    (h.completedDates || []).forEach((d) => datesWithCompletions.add(d));
  });

  if (datesWithCompletions.size === 0) return 0;

  // Streak continues if completed today OR yesterday
  let streak = 0;
  let checkDate = new Date();

  // If not completed today, start checking from yesterday
  if (!datesWithCompletions.has(todayStr)) {
    if (!datesWithCompletions.has(yesterdayStr)) {
      return 0;
    }
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const key = formatDateKey(checkDate);
    if (datesWithCompletions.has(key)) {
      streak += 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
};
