/**
 * ChatContext.js — Global State management for conversations and messages.
 *
 * Uses the reusable `messageStorage` utility for AsyncStorage persistence.
 * Guarantees:
 *  - Separate message histories per contact.
 *  - Messages loaded from AsyncStorage on launch & persisted on send.
 *  - Chronological message ordering.
 *  - Chat list latest message & timestamp updated automatically.
 *  - Safe fallback on empty conversations & storage errors.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  SAMPLE_CONVERSATIONS,
  INITIAL_MESSAGES_BY_CONVERSATION,
} from '../data/conversations';
import {
  loadConversationsFromStorage,
  saveConversationsToStorage,
  loadMessagesFromStorage,
  appendMessageAndSave,
  editMessageAndSave,
  deleteMessageAndSave,
} from '../utils/messageStorage';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState(SAMPLE_CONVERSATIONS);
  const [messagesByConversation, setMessagesByConversation] = useState(
    INITIAL_MESSAGES_BY_CONVERSATION
  );
  const [isLoaded, setIsLoaded] = useState(false);

  // ─── 1. Load persisted data from AsyncStorage on app launch ────────────────
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const [storedConvs, storedMsgs] = await Promise.all([
          loadConversationsFromStorage(),
          loadMessagesFromStorage(),
        ]);

        if (isMounted) {
          if (storedConvs && Array.isArray(storedConvs)) {
            setConversations(storedConvs);
          }
          if (storedMsgs && typeof storedMsgs === 'object') {
            setMessagesByConversation(storedMsgs);
          }
        }
      } catch (error) {
        console.warn('[ChatContext] Error loading initial chat data:', error);
      } finally {
        if (isMounted) {
          setIsLoaded(true);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  // ─── 2. Get messages for a specific conversation ──────────────────────────
  const getMessages = useCallback(
    (conversationId) => {
      if (!conversationId) return [];
      return messagesByConversation[conversationId] || [];
    },
    [messagesByConversation]
  );

  // ─── 3. Send and persist a new message ────────────────────────────────────
  const sendMessage = async (conversationId, text, senderId = 'me') => {
    if (!text || !text.trim()) return null;

    // Immediately call reusable storage utility to append and persist
    const result = await appendMessageAndSave({
      conversationId,
      messageData: { text, senderId },
      currentMessagesMap: messagesByConversation,
      currentConversations: conversations,
    });

    if (result) {
      setMessagesByConversation(result.updatedMessagesMap);
      setConversations(result.updatedConversations);
      return result.newMessage;
    }
    return null;
  };

  // ─── 4. Edit an existing sent message ────────────────────────────────────
  const editMessage = async (conversationId, messageId, newText) => {
    if (!newText || !newText.trim()) return null;

    const result = await editMessageAndSave({
      conversationId,
      messageId,
      newText,
      currentMessagesMap: messagesByConversation,
      currentConversations: conversations,
    });

    if (result) {
      setMessagesByConversation(result.updatedMessagesMap);
      setConversations(result.updatedConversations);
      return result.updatedMessage;
    }
    return null;
  };

  // ─── 5. Delete an existing sent message ──────────────────────────────────
  const deleteMessage = async (conversationId, messageId) => {
    const result = await deleteMessageAndSave({
      conversationId,
      messageId,
      currentMessagesMap: messagesByConversation,
      currentConversations: conversations,
    });

    if (result) {
      setMessagesByConversation(result.updatedMessagesMap);
      setConversations(result.updatedConversations);
      return true;
    }
    return false;
  };

  // ─── 6. Mark conversation as read ─────────────────────────────────────────
  const markAsRead = async (conversationId) => {
    let hasChanged = false;
    const updatedConvs = conversations.map((conv) => {
      if (conv.id === conversationId && conv.unreadCount > 0) {
        hasChanged = true;
        return { ...conv, unreadCount: 0 };
      }
      return conv;
    });

    if (hasChanged) {
      setConversations(updatedConvs);
      await saveConversationsToStorage(updatedConvs);
    }
  };

  // ─── 5. Find or create conversation for contact ───────────────────────────
  const getOrCreateConversation = async (contact) => {
    const existing = conversations.find(
      (c) =>
        (contact.id && c.contactId === contact.id) ||
        (contact.username &&
          c.username?.toLowerCase() === contact.username?.toLowerCase()) ||
        c.name.toLowerCase() === contact.name.toLowerCase()
    );
    if (existing) return existing;

    const newConv = {
      id: `conv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      contactId: contact.id,
      username: contact.username,
      name: contact.name,
      avatarInitials: contact.avatarInitials,
      avatarBg: contact.avatarBg || '#DBEAFE',
      avatarColor: contact.avatarColor || '#1D4ED8',
      lastMessage: 'Tap to start chatting',
      timestamp: 'Just now',
      unreadCount: 0,
      isOnline: contact.isOnline || false,
      lastSeen: contact.isOnline ? 'Active now' : 'Recently',
    };

    const updated = [newConv, ...conversations];
    setConversations(updated);
    await saveConversationsToStorage(updated);
    return newConv;
  };

  const totalUnread = conversations.reduce(
    (acc, curr) => acc + (curr.unreadCount || 0),
    0
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        isLoaded,
        getMessages,
        sendMessage,
        editMessage,
        deleteMessage,
        markAsRead,
        getOrCreateConversation,
        totalUnread,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
