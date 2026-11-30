/**
 * messageStorage.js — Reusable local storage utility for MiniChat messages & conversations.
 *
 * Uses AsyncStorage to persist:
 *  1. Separate message histories per conversation/contact.
 *  2. Updated conversations list (with latest message & timestamp).
 *
 * Handles storage errors safely with in-memory fallbacks and guarantees
 * chronological message ordering.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SAMPLE_CONVERSATIONS,
  INITIAL_MESSAGES_BY_CONVERSATION,
} from '../data/conversations.js';

export const STORAGE_KEYS = {
  CONVERSATIONS: 'minichat_conversations_v2',
  MESSAGES: 'minichat_messages_v2',
};

// ─── Chronological Sorting Helper ───────────────────────────────────────────
/**
 * Ensures messages in an array are strictly ordered from oldest to newest.
 */
export function sortMessagesChronologically(messages = []) {
  return [...messages].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

// ─── Format Time Helper ─────────────────────────────────────────────────────
export function formatMessageTime(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

// ─── Load Conversations ─────────────────────────────────────────────────────
/**
 * Loads conversations from AsyncStorage.
 * Falls back to SAMPLE_CONVERSATIONS if empty or on storage error.
 */
export async function loadConversationsFromStorage() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    if (!raw) {
      // Seed default sample conversations
      await saveConversationsToStorage(SAMPLE_CONVERSATIONS);
      return SAMPLE_CONVERSATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : SAMPLE_CONVERSATIONS;
  } catch (error) {
    console.warn('[messageStorage] Error loading conversations:', error);
    return SAMPLE_CONVERSATIONS;
  }
}

// ─── Save Conversations ─────────────────────────────────────────────────────
/**
 * Persists the conversations array to AsyncStorage.
 */
export async function saveConversationsToStorage(conversations) {
  try {
    if (!Array.isArray(conversations)) return;
    await AsyncStorage.setItem(
      STORAGE_KEYS.CONVERSATIONS,
      JSON.stringify(conversations)
    );
  } catch (error) {
    console.warn('[messageStorage] Error saving conversations:', error);
  }
}

// ─── Load Messages ──────────────────────────────────────────────────────────
/**
 * Loads the dictionary of messages { [conversationId]: Message[] } from AsyncStorage.
 * Falls back to INITIAL_MESSAGES_BY_CONVERSATION on initial run or error.
 */
export async function loadMessagesFromStorage() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.MESSAGES);
    if (!raw) {
      // Seed initial sample message threads
      await saveMessagesToStorage(INITIAL_MESSAGES_BY_CONVERSATION);
      return INITIAL_MESSAGES_BY_CONVERSATION;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      // Ensure all loaded conversation threads are sorted chronologically
      const sortedMap = {};
      Object.keys(parsed).forEach((convId) => {
        sortedMap[convId] = sortMessagesChronologically(parsed[convId] || []);
      });
      return sortedMap;
    }
    return INITIAL_MESSAGES_BY_CONVERSATION;
  } catch (error) {
    console.warn('[messageStorage] Error loading messages:', error);
    return INITIAL_MESSAGES_BY_CONVERSATION;
  }
}

// ─── Save Messages ──────────────────────────────────────────────────────────
/**
 * Persists the entire dictionary of messages to AsyncStorage.
 */
export async function saveMessagesToStorage(messagesMap) {
  try {
    if (!messagesMap || typeof messagesMap !== 'object') return;
    await AsyncStorage.setItem(
      STORAGE_KEYS.MESSAGES,
      JSON.stringify(messagesMap)
    );
  } catch (error) {
    console.warn('[messageStorage] Error saving messages:', error);
  }
}

// ─── Append Message & Update Conversation ───────────────────────────────────
/**
 * Adds a new message to a specific conversation, keeps messages sorted,
 * updates the conversation's last message & timestamp, and saves to AsyncStorage.
 *
 * @param {string} conversationId
 * @param {object} messageData - { text, senderId, senderName? }
 * @param {object} currentMessagesMap - current state of all messages
 * @param {Array} currentConversations - current state of conversations list
 * @returns {Promise<{ updatedMessagesMap, updatedConversations, newMessage }>}
 */
export async function appendMessageAndSave({
  conversationId,
  messageData,
  currentMessagesMap = {},
  currentConversations = [],
}) {
  try {
    const trimmedText = (messageData.text || '').trim();
    if (!trimmedText) return null;

    const now = new Date();
    const timeFormatted = messageData.timestamp || formatMessageTime(now);
    const createdAt = messageData.createdAt || now.getTime();

    const newMessage = {
      id:
        messageData.id ||
        `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      conversationId,
      text: trimmedText,
      senderId: messageData.senderId || 'me',
      timestamp: timeFormatted,
      createdAt,
    };

    // 1. Append message to the specific conversation thread & sort chronologically
    const existingMessages = currentMessagesMap[conversationId] || [];
    const updatedThread = sortMessagesChronologically([
      ...existingMessages,
      newMessage,
    ]);

    const updatedMessagesMap = {
      ...currentMessagesMap,
      [conversationId]: updatedThread,
    };

    // 2. Update latest message and timestamp in the conversations list
    const updatedConversations = currentConversations.map((conv) => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          lastMessage: trimmedText,
          timestamp: timeFormatted,
        };
      }
      return conv;
    });

    // 3. Persist both to AsyncStorage in parallel
    await Promise.all([
      saveMessagesToStorage(updatedMessagesMap),
      saveConversationsToStorage(updatedConversations),
    ]);

    return {
      updatedMessagesMap,
      updatedConversations,
      newMessage,
    };
  } catch (error) {
    console.warn('[messageStorage] Error in appendMessageAndSave:', error);
    return null;
  }
}

// ─── Clear All Chat Data (for testing or reset) ─────────────────────────────
export async function clearChatStorage() {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.CONVERSATIONS,
      STORAGE_KEYS.MESSAGES,
    ]);
  } catch (error) {
    console.warn('[messageStorage] Error clearing storage:', error);
  }
}
