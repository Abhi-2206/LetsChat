/**
 * messageStorage.js — Reusable local storage utility for MiniChat messages, conversations, and drafts.
 *
 * Uses AsyncStorage to persist:
 *  1. Separate message histories per conversation/contact.
 *  2. Message lifecycle states (sending, sent, failed) and image attachments.
 *  3. Updated conversations list (with latest message preview, timestamp, status).
 *  4. In-progress message drafts per conversation.
 *
 * Handles storage errors safely with in-memory fallbacks, prevents message duplication,
 * and guarantees strict chronological ordering.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SAMPLE_CONVERSATIONS,
  INITIAL_MESSAGES_BY_CONVERSATION,
} from '../data/conversations.js';

const storage = AsyncStorage?.default || AsyncStorage;

export const STORAGE_KEYS = {
  CONVERSATIONS: 'minichat_conversations_v2',
  MESSAGES: 'minichat_messages_v2',
  DRAFTS: 'minichat_drafts_v1',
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
 * Falls back to SAMPLE_CONVERSATIONS if empty or on storage corruption.
 */
export async function loadConversationsFromStorage() {
  try {
    const raw = await storage.getItem(STORAGE_KEYS.CONVERSATIONS);
    if (!raw) {
      await saveConversationsToStorage(SAMPLE_CONVERSATIONS);
      return SAMPLE_CONVERSATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : SAMPLE_CONVERSATIONS;
  } catch (error) {
    console.warn('[messageStorage] Error or corrupt data loading conversations:', error);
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
    await storage.setItem(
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
 * Falls back to INITIAL_MESSAGES_BY_CONVERSATION on initial run or storage error.
 */
export async function loadMessagesFromStorage() {
  try {
    const raw = await storage.getItem(STORAGE_KEYS.MESSAGES);
    if (!raw) {
      await saveMessagesToStorage(INITIAL_MESSAGES_BY_CONVERSATION);
      return INITIAL_MESSAGES_BY_CONVERSATION;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const sortedMap = {};
      Object.keys(parsed).forEach((convId) => {
        const thread = parsed[convId] || [];
        // Ensure all loaded messages have a valid status field
        const normalized = thread.map((msg) => ({
          ...msg,
          status: msg.status || 'sent',
        }));
        sortedMap[convId] = sortMessagesChronologically(normalized);
      });
      return sortedMap;
    }
    return INITIAL_MESSAGES_BY_CONVERSATION;
  } catch (error) {
    console.warn('[messageStorage] Error or corrupt data loading messages:', error);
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
    await storage.setItem(
      STORAGE_KEYS.MESSAGES,
      JSON.stringify(messagesMap)
    );
  } catch (error) {
    console.warn('[messageStorage] Error saving messages:', error);
  }
}

// ─── Append Message & Update Conversation ───────────────────────────────────
/**
 * Adds a new message to a specific conversation, prevents duplicate messages,
 * sets lifecycle status, updates the conversation's last message & timestamp,
 * and saves to AsyncStorage.
 *
 * @param {string} conversationId
 * @param {object} messageData - { text, imageUri, senderId, status, id, createdAt, timestamp }
 * @param {object} currentMessagesMap - current state of all messages
 * @param {Array} currentConversations - current state of conversations list
 * @returns {Promise<{ updatedMessagesMap, updatedConversations, newMessage } | null>}
 */
export async function appendMessageAndSave({
  conversationId,
  messageData,
  currentMessagesMap = {},
  currentConversations = [],
}) {
  try {
    const trimmedText = (messageData.text || '').trim();
    const imageUri = messageData.imageUri || null;

    // A message must contain either text or an image
    if (!trimmedText && !imageUri) return null;

    const now = new Date();
    const timeFormatted = messageData.timestamp || formatMessageTime(now);
    const createdAt = messageData.createdAt || now.getTime();
    const messageId =
      messageData.id ||
      `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newMessage = {
      id: messageId,
      conversationId,
      text: trimmedText,
      imageUri,
      senderId: messageData.senderId || 'me',
      status: messageData.status || 'sent',
      timestamp: timeFormatted,
      createdAt,
    };

    // 1. Prevent duplicate messages by ID
    const existingMessages = currentMessagesMap[conversationId] || [];
    const existsIndex = existingMessages.findIndex((m) => m.id === messageId);

    let updatedThread;
    if (existsIndex !== -1) {
      updatedThread = [...existingMessages];
      updatedThread[existsIndex] = newMessage;
    } else {
      updatedThread = [...existingMessages, newMessage];
    }

    updatedThread = sortMessagesChronologically(updatedThread);

    const updatedMessagesMap = {
      ...currentMessagesMap,
      [conversationId]: updatedThread,
    };

    // 2. Determine display text for last message preview
    const previewText = imageUri && !trimmedText ? '📷 Photo' : trimmedText;

    // 3. Update conversation preview and timestamp
    const updatedConversations = currentConversations.map((conv) => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          lastMessage: previewText,
          timestamp: timeFormatted,
        };
      }
      return conv;
    });

    // 4. Persist to storage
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

// ─── Retry Failed Message ───────────────────────────────────────────────────
/**
 * Retries sending a previously failed message by updating its status to 'sent'
 * and persisting to AsyncStorage.
 *
 * @param {string} conversationId
 * @param {string} messageId
 * @param {object} currentMessagesMap
 * @param {Array} currentConversations
 * @returns {Promise<{ updatedMessagesMap, updatedConversations, retriedMessage } | null>}
 */
export async function retryMessageAndSave({
  conversationId,
  messageId,
  currentMessagesMap = {},
  currentConversations = [],
}) {
  try {
    const thread = currentMessagesMap[conversationId] || [];
    const messageIndex = thread.findIndex((msg) => msg.id === messageId);
    if (messageIndex === -1) return null;

    const targetMessage = thread[messageIndex];
    const retriedMessage = {
      ...targetMessage,
      status: 'sent',
    };

    const updatedThread = [...thread];
    updatedThread[messageIndex] = retriedMessage;

    const updatedMessagesMap = {
      ...currentMessagesMap,
      [conversationId]: updatedThread,
    };

    // Update conversation's last message if this was the latest
    const latestMessage = updatedThread[updatedThread.length - 1];
    let updatedConversations = currentConversations;
    if (latestMessage && latestMessage.id === messageId) {
      const previewText =
        retriedMessage.imageUri && !retriedMessage.text
          ? '📷 Photo'
          : retriedMessage.text;
      updatedConversations = currentConversations.map((conv) => {
        if (conv.id === conversationId) {
          return {
            ...conv,
            lastMessage: previewText,
          };
        }
        return conv;
      });
    }

    await Promise.all([
      saveMessagesToStorage(updatedMessagesMap),
      saveConversationsToStorage(updatedConversations),
    ]);

    return {
      updatedMessagesMap,
      updatedConversations,
      retriedMessage,
    };
  } catch (error) {
    console.warn('[messageStorage] Error in retryMessageAndSave:', error);
    return null;
  }
}

// ─── Edit Message & Update Conversation ─────────────────────────────────────
/**
 * Edits an existing message's text, marks it as edited, updates conversation
 * lastMessage if needed, and saves to AsyncStorage.
 */
export async function editMessageAndSave({
  conversationId,
  messageId,
  newText,
  currentMessagesMap = {},
  currentConversations = [],
}) {
  try {
    const trimmedText = (newText || '').trim();
    if (!trimmedText) return null;

    const thread = currentMessagesMap[conversationId] || [];
    const messageIndex = thread.findIndex((msg) => msg.id === messageId);
    if (messageIndex === -1) return null;

    const targetMessage = thread[messageIndex];
    if (targetMessage.senderId !== 'me') {
      return null;
    }

    const updatedMessage = {
      ...targetMessage,
      text: trimmedText,
      isEdited: true,
      editedAt: Date.now(),
    };

    const updatedThread = [...thread];
    updatedThread[messageIndex] = updatedMessage;

    const updatedMessagesMap = {
      ...currentMessagesMap,
      [conversationId]: updatedThread,
    };

    const latestMessage = updatedThread[updatedThread.length - 1];
    let updatedConversations = currentConversations;
    if (latestMessage && latestMessage.id === messageId) {
      updatedConversations = currentConversations.map((conv) => {
        if (conv.id === conversationId) {
          return {
            ...conv,
            lastMessage: trimmedText,
          };
        }
        return conv;
      });
    }

    await Promise.all([
      saveMessagesToStorage(updatedMessagesMap),
      saveConversationsToStorage(updatedConversations),
    ]);

    return {
      updatedMessagesMap,
      updatedConversations,
      updatedMessage,
    };
  } catch (error) {
    console.warn('[messageStorage] Error in editMessageAndSave:', error);
    return null;
  }
}

// ─── Delete Message & Update Conversation ───────────────────────────────────
/**
 * Deletes an existing message from a conversation thread, updates conversation
 * lastMessage & timestamp with the new latest message (or empty state if none left),
 * and saves to AsyncStorage.
 */
export async function deleteMessageAndSave({
  conversationId,
  messageId,
  currentMessagesMap = {},
  currentConversations = [],
}) {
  try {
    const thread = currentMessagesMap[conversationId] || [];
    const messageIndex = thread.findIndex((msg) => msg.id === messageId);
    if (messageIndex === -1) return null;

    const targetMessage = thread[messageIndex];
    if (targetMessage.senderId !== 'me') {
      return null;
    }

    const updatedThread = thread.filter((msg) => msg.id !== messageId);
    const updatedMessagesMap = {
      ...currentMessagesMap,
      [conversationId]: updatedThread,
    };

    const newLatestMessage =
      updatedThread.length > 0 ? updatedThread[updatedThread.length - 1] : null;

    let previewText = 'No messages yet';
    let previewTime = '';
    if (newLatestMessage) {
      previewText =
        newLatestMessage.imageUri && !newLatestMessage.text
          ? '📷 Photo'
          : newLatestMessage.text;
      previewTime = newLatestMessage.timestamp;
    }

    const updatedConversations = currentConversations.map((conv) => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          lastMessage: previewText,
          timestamp: previewTime,
        };
      }
      return conv;
    });

    await Promise.all([
      saveMessagesToStorage(updatedMessagesMap),
      saveConversationsToStorage(updatedConversations),
    ]);

    return {
      updatedMessagesMap,
      updatedConversations,
    };
  } catch (error) {
    console.warn('[messageStorage] Error in deleteMessageAndSave:', error);
    return null;
  }
}

// ─── Search Messages Helper ─────────────────────────────────────────────────
export function searchMessages(messages = [], query = '') {
  const trimmed = (query || '').trim().toLowerCase();
  if (!trimmed) return [];
  return messages.filter((msg) =>
    (msg.text || '').toLowerCase().includes(trimmed)
  );
}

// ─── Draft Management ───────────────────────────────────────────────────────
/**
 * Saves an unsent message draft for a conversation.
 */
export async function saveDraftToStorage(conversationId, text) {
  try {
    if (!conversationId) return;
    const raw = await storage.getItem(STORAGE_KEYS.DRAFTS);
    const drafts = raw ? JSON.parse(raw) : {};
    if (text && text.trim()) {
      drafts[conversationId] = text;
    } else {
      delete drafts[conversationId];
    }
    await storage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
  } catch (error) {
    console.warn('[messageStorage] Error saving draft:', error);
  }
}

/**
 * Loads a saved draft for a conversation.
 */
export async function loadDraftFromStorage(conversationId) {
  try {
    if (!conversationId) return '';
    const raw = await storage.getItem(STORAGE_KEYS.DRAFTS);
    if (!raw) return '';
    const drafts = JSON.parse(raw);
    return (drafts && drafts[conversationId]) || '';
  } catch {
    return '';
  }
}

/**
 * Clears an unsent draft for a conversation.
 */
export async function clearDraftFromStorage(conversationId) {
  try {
    if (!conversationId) return;
    const raw = await storage.getItem(STORAGE_KEYS.DRAFTS);
    if (!raw) return;
    const drafts = JSON.parse(raw);
    if (drafts && drafts[conversationId]) {
      delete drafts[conversationId];
      await storage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
    }
  } catch (error) {
    console.warn('[messageStorage] Error clearing draft:', error);
  }
}

// ─── Clear All Chat Data (for testing or reset) ─────────────────────────────
export async function clearChatStorage() {
  try {
    await storage.multiRemove([
      STORAGE_KEYS.CONVERSATIONS,
      STORAGE_KEYS.MESSAGES,
      STORAGE_KEYS.DRAFTS,
    ]);
  } catch (error) {
    console.warn('[messageStorage] Error clearing storage:', error);
  }
}
