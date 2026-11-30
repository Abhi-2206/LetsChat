/**
 * ChatContext.js — Global State management for MiniChat conversations, messages, and drafts.
 *
 * Uses reusable storage and notification utilities to:
 *  - Separate message histories per contact.
 *  - Handle message status lifecycle (sending -> sent / failed).
 *  - Support image message attachments.
 *  - Provide retry capabilities for failed messages.
 *  - Persist conversation drafts.
 *  - Provide simulated incoming messages with local notification scheduling.
 *  - Respond to AppState changes (background -> foreground sync).
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { AppState } from 'react-native';
import {
  SAMPLE_CONVERSATIONS,
  INITIAL_MESSAGES_BY_CONVERSATION,
} from '../data/conversations';
import {
  loadConversationsFromStorage,
  saveConversationsToStorage,
  loadMessagesFromStorage,
  appendMessageAndSave,
  retryMessageAndSave,
  editMessageAndSave,
  deleteMessageAndSave,
  saveDraftToStorage,
  loadDraftFromStorage,
  clearDraftFromStorage,
} from '../utils/messageStorage';
import {
  scheduleMessageNotification,
  isConversationActive,
} from '../utils/notificationService';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState(SAMPLE_CONVERSATIONS);
  const [messagesByConversation, setMessagesByConversation] = useState(
    INITIAL_MESSAGES_BY_CONVERSATION
  );
  const [isLoaded, setIsLoaded] = useState(false);

  // References for reliable async callback access
  const conversationsRef = useRef(conversations);
  const messagesMapRef = useRef(messagesByConversation);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    messagesMapRef.current = messagesByConversation;
  }, [messagesByConversation]);

  // ─── 1. Load persisted data from AsyncStorage on app launch ────────────────
  const reloadDataFromStorage = useCallback(async () => {
    try {
      const [storedConvs, storedMsgs] = await Promise.all([
        loadConversationsFromStorage(),
        loadMessagesFromStorage(),
      ]);

      if (storedConvs && Array.isArray(storedConvs)) {
        setConversations(storedConvs);
      }
      if (storedMsgs && typeof storedMsgs === 'object') {
        setMessagesByConversation(storedMsgs);
      }
    } catch (error) {
      console.warn('[ChatContext] Error loading chat data from storage:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    reloadDataFromStorage();
  }, [reloadDataFromStorage]);

  // ─── 2. AppState Listener: Handle foreground / background transitions ───────
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        // App returned to foreground — ensure state is fresh from storage
        reloadDataFromStorage();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [reloadDataFromStorage]);

  // ─── 3. Get messages for a specific conversation ──────────────────────────
  const getMessages = useCallback(
    (conversationId) => {
      if (!conversationId) return [];
      return messagesByConversation[conversationId] || [];
    },
    [messagesByConversation]
  );

  // ─── 4. Trigger realistic simulated incoming reply ────────────────────────
  const triggerSimulatedReply = useCallback(
    (conversationId) => {
      const conv = conversationsRef.current.find((c) => c.id === conversationId);
      if (!conv) return;

      const replySamples = [
        "Sounds great, thanks for letting me know! 👍",
        "Got it! Let me check on that right away.",
        "Awesome! Looking forward to it.",
        "Received loud and clear! Talk soon. 🚀",
        "Thanks for the update! Let's catch up later today.",
      ];
      const randomReply =
        replySamples[Math.floor(Math.random() * replySamples.length)];

      setTimeout(async () => {
        const replyResult = await appendMessageAndSave({
          conversationId,
          messageData: {
            text: randomReply,
            senderId: 'contact',
            status: 'sent',
          },
          currentMessagesMap: messagesMapRef.current,
          currentConversations: conversationsRef.current,
        });

        if (replyResult) {
          setMessagesByConversation(replyResult.updatedMessagesMap);
          setConversations(replyResult.updatedConversations);

          // If the user is NOT actively viewing this conversation, schedule a notification
          if (!isConversationActive(conversationId)) {
            await scheduleMessageNotification({
              conversationId,
              senderName: conv.name,
              text: randomReply,
            });
          }
        }
      }, 2600);
    },
    []
  );

  // ─── 5. Send text message with lifecycle states ────────────────────────────
  const sendMessage = async (conversationId, text, senderId = 'me') => {
    if (!text || !text.trim()) return null;

    const result = await appendMessageAndSave({
      conversationId,
      messageData: {
        text,
        senderId,
        status: 'sent',
      },
      currentMessagesMap: messagesByConversation,
      currentConversations: conversations,
    });

    if (result) {
      setMessagesByConversation(result.updatedMessagesMap);
      setConversations(result.updatedConversations);

      // Trigger automatic incoming reply simulation if sent by 'me'
      if (senderId === 'me') {
        triggerSimulatedReply(conversationId);
      }

      return result.newMessage;
    }
    return null;
  };

  // ─── 6. Send image message with persistent storage URI ────────────────────
  const sendImageMessage = async (conversationId, imageUri, caption = '') => {
    if (!imageUri) return null;

    const result = await appendMessageAndSave({
      conversationId,
      messageData: {
        text: caption,
        imageUri,
        senderId: 'me',
        status: 'sent',
      },
      currentMessagesMap: messagesByConversation,
      currentConversations: conversations,
    });

    if (result) {
      setMessagesByConversation(result.updatedMessagesMap);
      setConversations(result.updatedConversations);

      triggerSimulatedReply(conversationId);
      return result.newMessage;
    }
    return null;
  };

  // ─── 7. Retry a failed message ────────────────────────────────────────────
  const retryMessage = async (conversationId, messageId) => {
    const result = await retryMessageAndSave({
      conversationId,
      messageId,
      currentMessagesMap: messagesByConversation,
      currentConversations: conversations,
    });

    if (result) {
      setMessagesByConversation(result.updatedMessagesMap);
      setConversations(result.updatedConversations);
      return result.retriedMessage;
    }
    return null;
  };

  // ─── 8. Edit an existing sent message ────────────────────────────────────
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

  // ─── 9. Delete an existing sent message ──────────────────────────────────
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

  // ─── 10. Mark conversation as read ────────────────────────────────────────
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

  // ─── 11. Find or create conversation for contact ──────────────────────────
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

  // ─── 12. Draft Management ─────────────────────────────────────────────────
  const saveDraft = async (conversationId, text) => {
    await saveDraftToStorage(conversationId, text);
  };

  const getDraft = async (conversationId) => {
    return await loadDraftFromStorage(conversationId);
  };

  const clearDraft = async (conversationId) => {
    await clearDraftFromStorage(conversationId);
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
        sendImageMessage,
        retryMessage,
        editMessage,
        deleteMessage,
        markAsRead,
        getOrCreateConversation,
        saveDraft,
        getDraft,
        clearDraft,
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
