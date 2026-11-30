/**
 * authStorage.js — Local demo authentication, user identity, and contact management using AsyncStorage.
 *
 * Security approach:
 *   - Passwords are hashed with a simple djb2-style string hash before storage.
 *   - Passwords are never stored as plain text.
 *   - No backend, JWT, MongoDB, or network calls are used.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = 'minichat_users_v2';
const SESSION_KEY = 'minichat_session_v2';

// ─── Simple deterministic hash (demo-only, not for production) ───────────────
function hashString(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
    hash |= 0; // convert to 32-bit int
  }
  return hash.toString(16);
}

export function hashPassword(password) {
  return hashString('minichat_demo_salt_v1' + password);
}

// ─── Initial Seed Demo Users ─────────────────────────────────────────────────
export const SEED_DEMO_USERS = [
  {
    id: 'user_alex_morgan',
    fullName: 'Alex Morgan',
    username: 'alexmorgan',
    email: 'alex.morgan@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-15T09:30:00.000Z',
    avatarInitials: 'AM',
    avatarBg: '#2563EB',
    avatarColor: '#FFFFFF',
    status: 'Mobile Developer',
    isOnline: true,
  },
  {
    id: 'user_sarah_jenkins',
    fullName: 'Sarah Jenkins',
    username: 'sarahjenkins',
    email: 'sarah.jenkins@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-16T10:00:00.000Z',
    avatarInitials: 'SJ',
    avatarBg: '#DBEAFE',
    avatarColor: '#1D4ED8',
    status: 'Engineering Manager',
    isOnline: true,
  },
  {
    id: 'user_david_chen',
    fullName: 'David Chen',
    username: 'davidchen',
    email: 'david.chen@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-17T11:00:00.000Z',
    avatarInitials: 'DC',
    avatarBg: '#E0E7FF',
    avatarColor: '#4338CA',
    status: 'Frontend Lead',
    isOnline: true,
  },
  {
    id: 'user_emily_watson',
    fullName: 'Emily Watson',
    username: 'emilywatson',
    email: 'emily.watson@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-18T12:00:00.000Z',
    avatarInitials: 'EW',
    avatarBg: '#FCE7F3',
    avatarColor: '#BE185D',
    status: 'UI/UX Designer',
    isOnline: false,
  },
  {
    id: 'user_michael_scott',
    fullName: 'Michael Scott',
    username: 'michaelscott',
    email: 'michael.scott@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-19T13:00:00.000Z',
    avatarInitials: 'MS',
    avatarBg: '#FEF3C7',
    avatarColor: '#B45309',
    status: 'Regional Director',
    isOnline: false,
  },
  {
    id: 'user_jessica_taylor',
    fullName: 'Jessica Taylor',
    username: 'jessicataylor',
    email: 'jessica.taylor@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-20T14:00:00.000Z',
    avatarInitials: 'JT',
    avatarBg: '#EDE9FE',
    avatarColor: '#6D28D9',
    status: 'QA Engineer',
    isOnline: true,
  },
  {
    id: 'user_lucas_kim',
    fullName: 'Lucas Kim',
    username: 'lucaskim',
    email: 'lucas.kim@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-21T15:00:00.000Z',
    avatarInitials: 'LK',
    avatarBg: '#FFEDD5',
    avatarColor: '#C2410C',
    status: 'Design Architect',
    isOnline: true,
  },
  {
    id: 'user_sophia_martinez',
    fullName: 'Sophia Martinez',
    username: 'sophiamartinez',
    email: 'sophia.martinez@minichat.io',
    passwordHash: hashPassword('password123'),
    createdAt: '2026-01-22T16:00:00.000Z',
    avatarInitials: 'SM',
    avatarBg: '#CFFAFE',
    avatarColor: '#0E7490',
    status: 'DevOps Engineer',
    isOnline: false,
  },
];

// ─── User Store Helpers ───────────────────────────────────────────────────────
export async function getUsers() {
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    if (!raw) {
      // Seed default demo users for instant out-of-the-box demo testing
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(SEED_DEMO_USERS));
      return SEED_DEMO_USERS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(SEED_DEMO_USERS));
      return SEED_DEMO_USERS;
    }
    return parsed;
  } catch (error) {
    console.warn('[authStorage] Error reading users:', error);
    return SEED_DEMO_USERS;
  }
}

export async function saveUsers(users) {
  try {
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.warn('[authStorage] Error saving users:', error);
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Register a new user with unique username, email, full name, and password.
 * Returns { success: true, user } or { success: false, error: string }
 */
export async function registerUser({ fullName, username, email, password }) {
  const trimmedName = (fullName || '').trim();
  const trimmedUsername = (username || '').trim().toLowerCase();
  const trimmedEmail = (email || '').trim().toLowerCase();

  // Validate username presence and format
  if (!trimmedUsername) {
    return { success: false, error: 'Username is required.' };
  }
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  if (!usernameRegex.test(trimmedUsername)) {
    return {
      success: false,
      error:
        'Username must be 3-20 characters and contain only letters, numbers, or underscores.',
    };
  }

  const users = await getUsers();

  // Check for duplicate username
  if (users.some((u) => u.username?.toLowerCase() === trimmedUsername)) {
    return {
      success: false,
      error: 'This username is already taken. Please choose another.',
    };
  }

  // Check for duplicate email
  if (users.some((u) => u.email?.toLowerCase() === trimmedEmail)) {
    return {
      success: false,
      error: 'An account with this email already exists.',
    };
  }

  const initials =
    trimmedName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'U';

  const uniqueId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const newUser = {
    id: uniqueId,
    fullName: trimmedName,
    username: trimmedUsername,
    email: trimmedEmail,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    avatarInitials: initials,
    status: 'Active now',
    isOnline: true,
  };

  const updatedUsers = [...users, newUser];
  await saveUsers(updatedUsers);

  // Auto-login after registration — persist session
  const sessionUser = { ...newUser };
  delete sessionUser.passwordHash;
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
}

/**
 * Log in with username and password.
 * Supports username (or email) matching.
 * Returns { success: true, user } or { success: false, error: string }
 */
export async function loginUser({ username, password }) {
  const identifier = (username || '').trim().toLowerCase();
  if (!identifier) {
    return { success: false, error: 'Username is required.' };
  }
  if (!password) {
    return { success: false, error: 'Password is required.' };
  }

  const users = await getUsers();

  const found = users.find(
    (u) =>
      u.username?.toLowerCase() === identifier ||
      u.email?.toLowerCase() === identifier
  );

  if (!found) {
    return {
      success: false,
      error: 'No account found with this username.',
    };
  }

  if (found.passwordHash !== hashPassword(password)) {
    return { success: false, error: 'Incorrect password. Please try again.' };
  }

  const sessionUser = { ...found };
  delete sessionUser.passwordHash;
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
}

/**
 * Returns available registered demo users, excluding the current logged-in user.
 */
export async function getRegisteredContacts(currentUserId) {
  const users = await getUsers();
  return users
    .filter((u) => u.id !== currentUserId)
    .map((u) => {
      const contact = { ...u };
      delete contact.passwordHash;
      return {
        id: contact.id,
        name: contact.fullName,
        username: contact.username || contact.email?.split('@')[0],
        email: contact.email,
        avatarInitials: contact.avatarInitials,
        avatarBg: contact.avatarBg || '#DBEAFE',
        avatarColor: contact.avatarColor || '#1D4ED8',
        status: contact.status || `@${contact.username || 'user'}`,
        isOnline: contact.isOnline ?? false,
      };
    });
}

/**
 * Update user profile details (Name, Username, Email).
 * Returns { success: true, user } or { success: false, error: string }
 */
export async function updateUserProfile({ id, fullName, username, email }) {
  const trimmedName = (fullName || '').trim();
  const trimmedUsername = (username || '').trim().toLowerCase();
  const trimmedEmail = (email || '').trim().toLowerCase();

  const users = await getUsers();

  // Check username conflict with another user
  if (trimmedUsername) {
    const usernameConflict = users.find(
      (u) => u.username?.toLowerCase() === trimmedUsername && u.id !== id
    );
    if (usernameConflict) {
      return {
        success: false,
        error: 'This username is already taken by another account.',
      };
    }
  }

  // Check email conflict with another user
  if (trimmedEmail) {
    const emailConflict = users.find(
      (u) => u.email?.toLowerCase() === trimmedEmail && u.id !== id
    );
    if (emailConflict) {
      return {
        success: false,
        error: 'This email is already in use by another account.',
      };
    }
  }

  const initials =
    trimmedName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'U';

  let updatedUser = null;
  const updatedUsers = users.map((u) => {
    if (u.id === id) {
      updatedUser = {
        ...u,
        fullName: trimmedName,
        username: trimmedUsername || u.username,
        email: trimmedEmail,
        avatarInitials: initials,
      };
      return updatedUser;
    }
    return u;
  });

  if (!updatedUser) {
    updatedUser = {
      id: id || `user_${Date.now()}`,
      fullName: trimmedName,
      username: trimmedUsername,
      email: trimmedEmail,
      avatarInitials: initials,
      createdAt: new Date().toISOString(),
    };
    updatedUsers.push(updatedUser);
  }

  await saveUsers(updatedUsers);

  // Update session
  const sessionUser = { ...updatedUser };
  delete sessionUser.passwordHash;
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
}

/**
 * Log out the current user — clears the active session while keeping registered accounts.
 */
export async function logoutUser() {
  await AsyncStorage.removeItem(SESSION_KEY);
}

/**
 * Restore a previously saved session on app launch.
 * Returns the user object or null if no active session.
 */
export async function getStoredSession() {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
