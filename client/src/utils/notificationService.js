/**
 * notificationService.js — Local Notification management for MiniChat.
 *
 * Uses expo-notifications to:
 *   1. Request notification permissions with clear user rationale.
 *   2. Generate local notifications for simulated incoming messages and events.
 *   3. Avoid redundant notifications when the user is actively viewing that conversation.
 *   4. Support deep navigation to the specific conversation when a notification is tapped.
 */

let Platform = { OS: 'ios' };
try {
  const RN = require('react-native');
  if (RN && RN.Platform) {
    Platform = RN.Platform;
  }
} catch {
  // Fallback for non-RN environments
}

let Notifications = null;
try {
  Notifications = require('expo-notifications');
  if (Notifications?.setNotificationHandler) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }
} catch {
  // Safe fallback if notifications native module is unavailable
}

let activeConversationId = null;

/**
 * Updates the currently active/viewed conversation ID to prevent redundant notifications.
 *
 * @param {string|null} conversationId
 */
export function setActiveViewingConversation(conversationId) {
  activeConversationId = conversationId;
}

/**
 * Checks if a specific conversation is currently active on screen.
 *
 * @param {string} conversationId
 * @returns {boolean}
 */
export function isConversationActive(conversationId) {
  return Boolean(activeConversationId && activeConversationId === conversationId);
}

/**
 * Requests notification permissions from the operating system.
 *
 * @returns {Promise<{ granted: boolean, canAskAgain: boolean }>}
 */
export async function requestNotificationPermission() {
  try {
    if (Platform.OS === 'web' || !Notifications?.requestPermissionsAsync) {
      return { granted: false, canAskAgain: false };
    }

    const currentStatus = await Notifications.getPermissionsAsync();
    if (currentStatus.granted) {
      return { granted: true, canAskAgain: currentStatus.canAskAgain };
    }

    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });

    return {
      granted: requested.granted,
      canAskAgain: requested.canAskAgain,
    };
  } catch (error) {
    console.warn('[notificationService] Error requesting notification permissions:', error);
    return { granted: false, canAskAgain: false };
  }
}

/**
 * Schedules an immediate or slightly delayed local notification for an incoming message.
 *
 * @param {object} params
 * @param {string} params.conversationId
 * @param {string} params.senderName
 * @param {string} params.text
 * @param {number} [params.delaySeconds=0]
 * @returns {Promise<string|null>} notificationId
 */
export async function scheduleMessageNotification({
  conversationId,
  senderName,
  text,
  delaySeconds = 0,
}) {
  try {
    if (Platform.OS === 'web' || !Notifications?.scheduleNotificationAsync) {
      return null;
    }

    // Redundancy check: Avoid notification if user is already viewing this chat
    if (isConversationActive(conversationId)) {
      return null;
    }

    // Check permission
    const permissions = await Notifications.getPermissionsAsync();
    if (!permissions || !permissions.granted) {
      return null;
    }

    const trigger = delaySeconds > 0 ? { seconds: delaySeconds } : null;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: senderName || 'MiniChat',
        body: text || 'New message',
        data: { conversationId },
        sound: true,
      },
      trigger,
    });

    return notificationId;
  } catch (error) {
    console.warn('[notificationService] Error scheduling notification:', error);
    return null;
  }
}
