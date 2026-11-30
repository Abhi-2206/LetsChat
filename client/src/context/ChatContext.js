/**
 * ChatContext.js — State management for conversations and messages.
 *
 * Keeps conversations separate for each contact and maintains state
 * across navigation. Saves to AsyncStorage with demo fallback.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SAMPLE_CONVERSATIONS,
  INITIAL_MESSAGES_BY_CONVERSATION,
} from '../data/conversations';

const CONVERSATIONS_STORAGE_KEY = 'minichat_conversations_v1';
const MESSAGES_STORAGE_KEY = 'minichat_messages_v1';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState(SAMPLE_CONVERSATIONS);
  const [messagesByConversation, setMessagesByConversation] = useState(
    INITIAL_MESSAGES_BY_CONVERSATION
  );
  const [isLoaded, setIsLoaded] = useState(false);

  // ─── 1. Load persisted conversations and messages on mount ─────────────────
  useEffect(() => {
    (async () => {
      try {
        const storedConvs = await AsyncStorage.getItem(CONVERSATIONS_STORAGE_KEY);
        const storedMsgs = await AsyncStorage.getItem(MESSAGES_STORAGE_KEY);

        if (storedConvs) {
          setConversations(JSON.parse(storedConvs));
        }
        if (storedMsgs) {
          setMessagesByConversation(JSON.parse(storedMsgs));
        }
      } catch (err) {
        console.warn('Failed to load chat history from storage:', err);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  // ─── Helper to persist state to AsyncStorage ──────────────────────────────
  const persistState = async (newConvs, newMsgs) => {
    try {
      if (newConvs) {
        await AsyncStorage.setItem(
          CONVERSATIONS_STORAGE_KEY,
          JSON.stringify(newConvs)
        );
      }
      if (newMsgs) {
        await AsyncStorage.setItem(
          MESSAGES_STORAGE_KEY,
          JSON.stringify(newMsgs)
        );
      }
    } catch (err) {
      console.warn('Failed to persist chat state:', err);
    }
  };

  // ─── 2. Get messages for a specific conversation ──────────────────────────
  const getMessages = (conversationId) => {
    return messagesByConversation[conversationId] || [];
  };

  // ─── 3. Send a message in a conversation ──────────────────────────────────
  const sendMessage = (conversationId, text) => {
    if (!text || !text.trim()) return null;

    const trimmed = text.trim();
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newMsg = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      conversationId,
      text: trimmed,
      senderId: 'me',
      timestamp: timeFormatted,
      createdAt: now.getTime(),
    };

    // Update messages
    const currentMsgs = messagesByConversation[conversationId] || [];
    const updatedMsgs = [...currentMsgs, newMsg];
    const newMessagesMap = {
      ...messagesByConversation,
      [conversationId]: updatedMsgs,
    };
    setMessagesByConversation(newMessagesMap);

    // Update conversation last message and timestamp in list
    const updatedConvs = conversations.map((conv) => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          lastMessage: trimmed,
          timestamp: timeFormatted,
        };
      }
      return conv;
    });
    setConversations(updatedConvs);

    persistState(updatedConvs, newMessagesMap);
    return newMsg;
  };

  // ─── 4. Mark conversation unread count as read ─────────────────────────────
  const markAsRead = (conversationId) => {
    let changed = false;
    const updatedConvs = conversations.map((conv) => {
      if (conv.id === conversationId && conv.unreadCount > 0) {
        changed = true;
        return { ...conv, unreadCount: 0 };
      }
      return conv;
    });

    if (changed) {
      setConversations(updatedConvs);
      persistState(updatedConvs, null);
    }
  };

  // ─── 5. Find or create conversation for contact ───────────────────────────
  const getOrCreateConversation = (contact) => {
    const existing = conversations.find(
      (c) => c.name.toLowerCase() === contact.name.toLowerCase()
    );
    if (existing) return existing;

    const newConv = {
      id: `conv_${Date.now()}`,
      name: contact.name,
      avatarInitials: contact.avatarInitials,
      avatarBg: contact.avatarBg,
      avatarColor: contact.avatarColor,
      lastMessage: 'Tap to start chatting',
      timestamp: 'Just now',
      unreadCount: 0,
      isOnline: contact.isOnline || false,
      lastSeen: contact.isOnline ? 'Active now' : 'Recently',
    };

    const updated = [newConv, ...conversations];
    setConversations(updated);
    persistState(updated, null);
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
