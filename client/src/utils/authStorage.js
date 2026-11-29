/**
 * authStorage.js — Local demo authentication and profile management using AsyncStorage.
 *
 * Security approach:
 *   - Passwords are hashed with a simple djb2-style string hash before storage.
 *   - This is a demo-only measure so passwords are never stored as plain text.
 *   - No backend, JWT, or network calls are used.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = 'minichat_users';
const SESSION_KEY = 'minichat_session';

// ─── Simple deterministic hash (demo-only, not for production) ───────────────
function hashString(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
    hash |= 0; // convert to 32-bit int
  }
  return hash.toString(16);
}

function hashPassword(password) {
  return hashString('minichat_demo_salt_v1' + password);
}

// ─── Initial Seed Demo User ──────────────────────────────────────────────────
const DEFAULT_DEMO_USER = {
  id: 'user_alex_morgan',
  fullName: 'Alex Morgan',
  email: 'alex.morgan@minichat.io',
  passwordHash: hashPassword('password123'),
  createdAt: '2026-01-15T09:30:00.000Z',
  avatarInitials: 'AM',
};

// ─── User store helpers ───────────────────────────────────────────────────────
async function getUsers() {
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    if (!raw) {
      // Seed default demo user for instant out-of-the-box demo testing
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify([DEFAULT_DEMO_USER]));
      return [DEFAULT_DEMO_USER];
    }
    return JSON.parse(raw);
  } catch {
    return [DEFAULT_DEMO_USER];
  }
}

async function saveUsers(users) {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Register a new user.
 * Returns { success: true, user } or { success: false, error: string }
 */
export async function registerUser({ fullName, email, password }) {
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedName = fullName.trim();

  const users = await getUsers();

  // Check for duplicate email
  if (users.find((u) => u.email === trimmedEmail)) {
    return { success: false, error: 'An account with this email already exists.' };
  }

  const initials = trimmedName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'U';

  const newUser = {
    id: `user_${Date.now()}`,
    fullName: trimmedName,
    email: trimmedEmail,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    avatarInitials: initials,
  };

  await saveUsers([...users, newUser]);

  // Auto-login after registration — persist session
  const sessionUser = { ...newUser };
  delete sessionUser.passwordHash;
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
}

/**
 * Log in with email + password.
 * Returns { success: true, user } or { success: false, error: string }
 */
export async function loginUser({ email, password }) {
  const trimmedEmail = email.trim().toLowerCase();
  const users = await getUsers();

  const found = users.find((u) => u.email === trimmedEmail);

  if (!found) {
    return { success: false, error: 'No account found with this email.' };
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
 * Update user profile details (Name & Email).
 * Returns { success: true, user } or { success: false, error: string }
 */
export async function updateUserProfile({ id, fullName, email }) {
  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim().toLowerCase();

  const users = await getUsers();

  // Check if another account is already using the new email
  const emailConflict = users.find(
    (u) => u.email === trimmedEmail && u.id !== id
  );
  if (emailConflict) {
    return { success: false, error: 'This email is already in use by another account.' };
  }

  const initials = trimmedName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'U';

  let updatedUser = null;
  const updatedUsers = users.map((u) => {
    if (u.id === id || (id == null && u.email === trimmedEmail)) {
      updatedUser = {
        ...u,
        fullName: trimmedName,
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
 * Log out the current user — clears the active session while keeping account data.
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
