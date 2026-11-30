import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
  Modal,
  Image,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../constants/theme';
import Avatar from '../components/Avatar';
import { useChat } from '../context/ChatContext';
import { saveImageToPersistentStorage } from '../utils/mediaStorage';
import { setActiveViewingConversation } from '../utils/notificationService';

export default function ChatScreen({
  route,
  navigation,
  conversation: propConversation,
  onBack: propOnBack,
}) {
  const conversation = route?.params?.conversation || propConversation;
  const conversationId = conversation?.id;

  const {
    getMessages,
    sendMessage,
    sendImageMessage,
    retryMessage,
    editMessage,
    deleteMessage,
    markAsRead,
    saveDraft,
    getDraft,
    clearDraft,
  } = useChat();

  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);

  const messages = getMessages(conversationId);

  // ─── Search State ──────────────────────────────────────────────────────────
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedMessageId, setHighlightedMessageId] = useState(null);

  // ─── Edit / Delete Context Menu State ──────────────────────────────────────
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);

  // ─── Edit Modal State ──────────────────────────────────────────────────────
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [editText, setEditText] = useState('');

  // ─── Image Sharing & Preview State ─────────────────────────────────────────
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  const [imageCaption, setImageCaption] = useState('');
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

  // ─── Notification Active Conversation Tracking ─────────────────────────────
  useEffect(() => {
    if (conversationId) {
      setActiveViewingConversation(conversationId);
      markAsRead(conversationId);
    }
    return () => {
      setActiveViewingConversation(null);
    };
  }, [conversationId]);

  // ─── Draft Management: Load & Save ─────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;
    (async () => {
      if (conversationId) {
        const draft = await getDraft(conversationId);
        if (isMounted && draft) {
          setInputText(draft);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [conversationId]);

  const handleInputChange = (text) => {
    setInputText(text);
    if (conversationId) {
      saveDraft(conversationId, text);
    }
  };

  // Scroll to bottom whenever messages update (if not currently searching)
  useEffect(() => {
    if (messages.length > 0 && !isSearching) {
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [messages.length, isSearching]);

  // Filter messages by search keyword
  const searchResults = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) return [];
    return messages.filter((m) =>
      (m.text || '').toLowerCase().includes(trimmed)
    );
  }, [messages, searchQuery]);

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    } else if (propOnBack) {
      propOnBack();
    }
  };

  // Send message
  const handleSend = () => {
    if (!inputText.trim()) return;

    const textToSend = inputText.trim();
    sendMessage(conversationId, textToSend);
    setInputText('');
    clearDraft(conversationId);

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 80);
  };

  // ─── Image Selection & Permission ─────────────────────────────────────────
  const handlePickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        const msg =
          'Media Library permission is required to send images from your photo gallery. Please enable it in device settings.';
        if (Platform.OS === 'web') {
          window.alert(msg);
        } else {
          Alert.alert('Permission Needed', msg, [{ text: 'OK' }]);
        }
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedImageUri(result.assets[0].uri);
        setImageCaption('');
        setImagePreviewVisible(true);
      }
    } catch (err) {
      console.warn('Error launching image picker:', err);
      Alert.alert('Error', 'Unable to open photo gallery. Please try again.');
    }
  };

  const handleSendImage = async () => {
    if (!selectedImageUri) return;
    setIsSavingImage(true);

    try {
      const persistentUri = await saveImageToPersistentStorage(
        selectedImageUri
      );
      await sendImageMessage(
        conversationId,
        persistentUri,
        imageCaption.trim()
      );
      setImagePreviewVisible(false);
      setSelectedImageUri(null);
      setImageCaption('');
    } catch (err) {
      console.warn('Error sending image:', err);
      Alert.alert('Error', 'Failed to save and send photo. Please try again.');
    } finally {
      setIsSavingImage(false);
    }
  };

  const handleRetryMessage = async (message) => {
    await retryMessage(conversationId, message.id);
  };

  // Demo audio/video call
  const handleCall = (type) => {
    const msg = `${type} calling ${conversation?.name}... (Demo mode)`;
    if (Platform.OS === 'web') {
      window.alert(msg);
    } else {
      Alert.alert(type, msg, [{ text: 'OK' }]);
    }
  };

  // ─── Search Navigation ────────────────────────────────────────────────────
  const handleSelectSearchResult = (messageId) => {
    const index = messages.findIndex((m) => m.id === messageId);
    setIsSearching(false);
    setSearchQuery('');

    if (index !== -1) {
      setHighlightedMessageId(messageId);

      setTimeout(() => {
        try {
          flatListRef.current?.scrollToIndex({
            index,
            animated: true,
            viewPosition: 0.5,
          });
        } catch (e) {
          flatListRef.current?.scrollToOffset({
            offset: Math.max(0, index * 60),
            animated: true,
          });
        }
      }, 120);

      setTimeout(() => {
        setHighlightedMessageId(null);
      }, 2500);
    }
  };

  // ─── Message Context Menu Handlers ────────────────────────────────────────
  const handleMessageLongPress = (item) => {
    if (item.senderId !== 'me') {
      const msg = 'Only your own sent messages can be edited or deleted.';
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Message Options', msg, [{ text: 'OK' }]);
      }
      return;
    }

    setSelectedMessage(item);
    setMenuModalVisible(true);
  };

  const handleOpenEdit = () => {
    if (!selectedMessage) return;
    const msg = selectedMessage;
    setMenuModalVisible(false);
    setEditingMessage(msg);
    setEditText(msg.text);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editText.trim() || !editingMessage) return;

    const trimmed = editText.trim();
    if (trimmed !== editingMessage.text) {
      await editMessage(conversationId, editingMessage.id, trimmed);
    }

    setEditModalVisible(false);
    setEditingMessage(null);
    setEditText('');
  };

  const handleCancelEdit = () => {
    setEditModalVisible(false);
    setEditingMessage(null);
    setEditText('');
  };

  const handleDeletePress = () => {
    if (!selectedMessage) return;
    const msgToDelete = selectedMessage;
    setMenuModalVisible(false);

    const proceedDelete = async () => {
      try {
        await deleteMessage(conversationId, msgToDelete.id);
      } catch (err) {
        console.warn('Error deleting message:', err);
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'Are you sure you want to delete this message? This action cannot be undone.'
      );
      if (confirmed) {
        proceedDelete();
      }
    } else {
      Alert.alert(
        'Delete Message',
        'Are you sure you want to delete this message? This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: proceedDelete,
          },
        ]
      );
    }
  };

  // ─── Render Message Item ──────────────────────────────────────────────────
  const renderMessageItem = ({ item }) => {
    const isMe = item.senderId === 'me';
    const isHighlighted = item.id === highlightedMessageId;
    const isFailed = item.status === 'failed';
    const isSending = item.status === 'sending';

    return (
      <View
        style={[
          styles.messageRow,
          isMe ? styles.messageRowMe : styles.messageRowOther,
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.88}
          onLongPress={() => handleMessageLongPress(item)}
          delayLongPress={350}
          style={[
            styles.messageBubble,
            isMe ? styles.bubbleMe : styles.bubbleOther,
            isHighlighted && styles.bubbleHighlighted,
            isFailed && styles.bubbleFailed,
          ]}
        >
          {/* Image message attachment */}
          {item.imageUri ? (
            <View style={styles.bubbleImageContainer}>
              <Image
                source={{ uri: item.imageUri }}
                style={styles.bubbleImage}
                resizeMode="cover"
                onError={() => {
                  setImageErrors((prev) => ({ ...prev, [item.id]: true }));
                }}
              />
              {imageErrors[item.id] && (
                <View style={styles.imageErrorFallback}>
                  <Text style={styles.imageErrorText}>📷 Photo unavailable</Text>
                </View>
              )}
            </View>
          ) : null}

          {/* Text content if present */}
          {item.text ? (
            <Text
              style={[
                styles.messageText,
                isMe ? styles.messageTextMe : styles.messageTextOther,
              ]}
            >
              {item.text}
            </Text>
          ) : null}

          {/* Metadata row: edited tag, timestamp, and message lifecycle status */}
          <View style={styles.messageMetaRow}>
            {item.isEdited && (
              <Text
                style={[
                  styles.editedIndicator,
                  isMe
                    ? styles.editedIndicatorMe
                    : styles.editedIndicatorOther,
                ]}
              >
                Edited •{' '}
              </Text>
            )}
            <Text
              style={[
                styles.timestampText,
                isMe ? styles.timestampMe : styles.timestampOther,
              ]}
            >
              {item.timestamp}
            </Text>

            {/* Outgoing Message Status Indicators */}
            {isMe && (
              <View style={styles.statusIndicatorWrapper}>
                {isSending ? (
                  <Text style={styles.statusSendingText}> 🕒</Text>
                ) : isFailed ? (
                  <TouchableOpacity
                    onPress={() => handleRetryMessage(item)}
                    style={styles.retryBadge}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.statusFailedText}> ⚠️ Retry</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.statusSentText}> ✓✓</Text>
                )}
              </View>
            )}
          </View>

          {/* Emoji Reactions display if present */}
          {item.reactions && Object.keys(item.reactions).length > 0 && (
            <View style={styles.reactionsRow}>
              {Object.entries(item.reactions).map(([emoji, users]) =>
                Array.isArray(users) && users.length > 0 ? (
                  <View key={emoji} style={styles.reactionBadge}>
                    <Text style={styles.reactionEmoji}>{emoji}</Text>
                    {users.length > 1 && (
                      <Text style={styles.reactionCount}>{users.length}</Text>
                    )}
                  </View>
                ) : null
              )}
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={COLORS.card} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {/* ── 1. Chat Header ────────────────────────────────────────────── */}
        {!isSearching ? (
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              activeOpacity={0.7}
              accessibilityLabel="Back to chat list"
            >
              <Text style={styles.backButtonIcon}>‹</Text>
            </TouchableOpacity>

            <View style={styles.headerAvatarWrapper}>
              <Avatar
                initials={conversation?.avatarInitials}
                size={42}
                backgroundColor={conversation?.avatarBg}
                textColor={conversation?.avatarColor}
                isOnline={conversation?.isOnline}
                showStatus={true}
              />
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.headerName} numberOfLines={1}>
                {conversation?.name}
              </Text>
              <View style={styles.statusRow}>
                {conversation?.isOnline && <View style={styles.onlineDot} />}
                <Text style={styles.statusText}>
                  {conversation?.isOnline
                    ? 'Active now'
                    : conversation?.lastSeen || 'Offline'}
                </Text>
              </View>
            </View>

            {/* Quick Header Actions */}
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerActionButton}
                onPress={() => setIsSearching(true)}
                activeOpacity={0.7}
                accessibilityLabel="Search messages"
              >
                <Text style={styles.headerActionIcon}>🔍</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerActionButton}
                onPress={() => handleCall('Audio Call')}
                activeOpacity={0.7}
              >
                <Text style={styles.headerActionIcon}>📞</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerActionButton}
                onPress={() => handleCall('Video Call')}
                activeOpacity={0.7}
              >
                <Text style={styles.headerActionIcon}>📹</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.searchHeader}>
            <View style={styles.searchInputWrapper}>
              <Text style={styles.searchHeaderIcon}>🔍</Text>
              <TextInput
                style={styles.searchHeaderInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search messages..."
                placeholderTextColor={COLORS.textMuted}
                autoFocus
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  style={styles.searchClearButton}
                  activeOpacity={0.7}
                  accessibilityLabel="Clear search"
                >
                  <Text style={styles.searchClearIcon}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={styles.searchCancelButton}
              onPress={() => {
                setIsSearching(false);
                setSearchQuery('');
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.searchCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Search Results Overlay Panel ───────────────────────────────── */}
        {isSearching && searchQuery.trim().length > 0 && (
          <View style={styles.searchResultsOverlay}>
            <View style={styles.searchResultsHeader}>
              <Text style={styles.searchResultsCount}>
                {searchResults.length === 0
                  ? 'No matching messages'
                  : `${searchResults.length} matching message${
                      searchResults.length === 1 ? '' : 's'
                    }`}
              </Text>
            </View>

            {searchResults.length === 0 ? (
              <View style={styles.searchEmptyContainer}>
                <Text style={styles.searchEmptyIcon}>🔍</Text>
                <Text style={styles.searchEmptyTitle}>No messages found</Text>
                <Text style={styles.searchEmptySubtitle}>
                  No messages matched "{searchQuery.trim()}". Try searching
                  with a different word.
                </Text>
                <TouchableOpacity
                  style={styles.searchClearFilterBtn}
                  onPress={() => setSearchQuery('')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.searchClearFilterText}>Clear Search</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={searchResults}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                  const isMe = item.senderId === 'me';
                  return (
                    <TouchableOpacity
                      style={styles.searchResultItem}
                      onPress={() => handleSelectSearchResult(item.id)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.searchResultTopRow}>
                        <Text style={styles.searchResultSender}>
                          {isMe ? 'You' : conversation?.name}
                        </Text>
                        <View style={styles.searchResultMeta}>
                          {item.isEdited && (
                            <Text style={styles.searchResultEdited}>
                              Edited •{' '}
                            </Text>
                          )}
                          <Text style={styles.searchResultTime}>
                            {item.timestamp}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.searchResultText} numberOfLines={2}>
                        {item.imageUri ? `📷 Photo ${item.text ? `— ${item.text}` : ''}` : item.text}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        )}

        {/* ── 2. Message History List ───────────────────────────────────── */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={[
            styles.messagesListContent,
            messages.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          onScrollToIndexFailed={(info) => {
            flatListRef.current?.scrollToOffset({
              offset: info.averageItemLength * info.index,
              animated: true,
            });
          }}
          onContentSizeChange={() => {
            if (messages.length > 0 && !isSearching) {
              flatListRef.current?.scrollToEnd({ animated: false });
            }
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyAvatar}>
                <Avatar
                  initials={conversation?.avatarInitials}
                  size={64}
                  backgroundColor={conversation?.avatarBg}
                  textColor={conversation?.avatarColor}
                />
              </View>
              <Text style={styles.emptyTitle}>
                Chat with {conversation?.name}
              </Text>
              <Text style={styles.emptySubtitle}>
                No messages yet. Send a friendly message, share a photo, or say hi! 👋
              </Text>
            </View>
          }
        />

        {/* ── 3. Bottom Message Input Bar ──────────────────────────────── */}
        <View style={styles.inputContainer}>
          {/* Gallery image picker button */}
          <TouchableOpacity
            style={styles.attachButton}
            onPress={handlePickImage}
            activeOpacity={0.7}
            accessibilityLabel="Send an image from gallery"
          >
            <Text style={styles.attachButtonIcon}>📷</Text>
          </TouchableOpacity>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={handleInputChange}
              placeholder={`Message ${conversation?.name?.split(' ')[0] || ''}...`}
              placeholderTextColor={COLORS.textMuted}
              multiline={false}
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.sendButton,
              !inputText.trim() && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!inputText.trim()}
            activeOpacity={0.8}
            accessibilityLabel="Send message"
          >
            <Text style={styles.sendButtonIcon}>↑</Text>
          </TouchableOpacity>
        </View>

        {/* ── 4. Image Preview & Caption Modal ───────────────────────────── */}
        <Modal
          visible={imagePreviewVisible}
          transparent={false}
          animationType="slide"
          onRequestClose={() => {
            if (!isSavingImage) {
              setImagePreviewVisible(false);
              setSelectedImageUri(null);
            }
          }}
        >
          <SafeAreaView style={styles.imagePreviewModal}>
            <View style={styles.imagePreviewHeader}>
              <TouchableOpacity
                onPress={() => {
                  setImagePreviewVisible(false);
                  setSelectedImageUri(null);
                }}
                disabled={isSavingImage}
                style={styles.previewCancelButton}
              >
                <Text style={styles.previewCancelText}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.imagePreviewTitle}>Send Photo</Text>
              <View style={{ width: 60 }} />
            </View>

            <View style={styles.previewImageContainer}>
              {selectedImageUri ? (
                <Image
                  source={{ uri: selectedImageUri }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              ) : null}
            </View>

            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.previewBottomBar}
            >
              <View style={styles.previewInputWrapper}>
                <TextInput
                  style={styles.previewInput}
                  placeholder="Add a caption..."
                  placeholderTextColor={COLORS.textMuted}
                  value={imageCaption}
                  onChangeText={setImageCaption}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.previewSendButton,
                  isSavingImage && styles.previewSendButtonDisabled,
                ]}
                onPress={handleSendImage}
                disabled={isSavingImage}
                activeOpacity={0.8}
              >
                {isSavingImage ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <Text style={styles.previewSendButtonText}>Send Photo</Text>
                )}
              </TouchableOpacity>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </Modal>

        {/* ── 5. Message Options Context Menu Modal ──────────────────────── */}
        <Modal
          visible={menuModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setMenuModalVisible(false)}
          >
            <View style={styles.menuCard}>
              <View style={styles.menuHeader}>
                <Text style={styles.menuHeaderTitle}>Message Options</Text>
                <Text style={styles.menuPreviewText} numberOfLines={2}>
                  "{selectedMessage?.text || (selectedMessage?.imageUri ? 'Photo' : '')}"
                </Text>
              </View>

              <TouchableOpacity
                style={styles.menuOption}
                onPress={handleOpenEdit}
                activeOpacity={0.7}
              >
                <Text style={styles.menuOptionIcon}>✏️</Text>
                <View style={styles.menuOptionTextWrapper}>
                  <Text style={styles.menuOptionTitle}>Edit Message</Text>
                  <Text style={styles.menuOptionSubtitle}>
                    Update message content
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuOption}
                onPress={handleDeletePress}
                activeOpacity={0.7}
              >
                <Text style={styles.menuOptionIcon}>🗑️</Text>
                <View style={styles.menuOptionTextWrapper}>
                  <Text
                    style={[
                      styles.menuOptionTitle,
                      styles.menuOptionTitleDestructive,
                    ]}
                  >
                    Delete Message
                  </Text>
                  <Text style={styles.menuOptionSubtitle}>
                    Remove this message permanently
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuCancelButton}
                onPress={() => setMenuModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.menuCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ── 6. Edit Message Modal ─────────────────────────────────────── */}
        <Modal
          visible={editModalVisible}
          transparent
          animationType="fade"
          onRequestClose={handleCancelEdit}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalBackdrop}
          >
            <View style={styles.editCard}>
              <Text style={styles.editTitle}>Edit Message</Text>
              <Text style={styles.editSubtitle}>
                Make changes to your sent message
              </Text>

              <TextInput
                style={styles.editInput}
                value={editText}
                onChangeText={setEditText}
                placeholder="Enter updated message..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                numberOfLines={3}
                autoFocus
              />

              <View style={styles.editActionsRow}>
                <TouchableOpacity
                  style={styles.editCancelBtn}
                  onPress={handleCancelEdit}
                  activeOpacity={0.7}
                >
                  <Text style={styles.editCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.editSaveBtn,
                    !editText.trim() && styles.editSaveBtnDisabled,
                  ]}
                  onPress={handleSaveEdit}
                  disabled={!editText.trim()}
                  activeOpacity={0.8}
                >
                  <Text style={styles.editSaveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // ── Header Styles ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  backButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonIcon: {
    fontSize: 32,
    color: COLORS.primary,
    fontWeight: '300',
    marginTop: -2,
  },
  headerAvatarWrapper: {
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  headerName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.online,
    marginRight: 5,
  },
  statusText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActionIcon: {
    fontSize: 15,
  },

  // ── Search Header Styles ──
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 38,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchHeaderIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  searchHeaderInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 0,
    height: '100%',
  },
  searchClearButton: {
    padding: 4,
  },
  searchClearIcon: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  searchCancelButton: {
    marginLeft: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  searchCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },

  // ── Search Results Overlay Panel ──
  searchResultsOverlay: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.background,
    zIndex: 100,
  },
  searchResultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  searchResultsCount: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  searchResultItem: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  searchResultTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  searchResultSender: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  searchResultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchResultEdited: {
    fontSize: 11,
    fontStyle: 'italic',
    color: COLORS.textMuted,
  },
  searchResultTime: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  searchResultText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 19,
  },
  searchEmptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  searchEmptyIcon: {
    fontSize: 36,
    marginBottom: 12,
  },
  searchEmptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  searchEmptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 16,
  },
  searchClearFilterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
  },
  searchClearFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },

  // ── Message History List Styles ──
  messagesListContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  messageRow: {
    marginVertical: 4,
    flexDirection: 'row',
    width: '100%',
  },
  messageRowMe: {
    justifyContent: 'flex-end',
  },
  messageRowOther: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    borderRadius: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  bubbleMe: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: COLORS.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  bubbleHighlighted: {
    borderWidth: 2,
    borderColor: '#F59E0B',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 3,
  },
  bubbleFailed: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },

  // ── Image Attachment Bubble ──
  bubbleImageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 6,
    backgroundColor: '#0F172A',
  },
  bubbleImage: {
    width: 220,
    height: 160,
    borderRadius: 12,
  },
  imageErrorFallback: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  imageErrorText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '500',
  },

  messageText: {
    fontSize: 15,
    lineHeight: 21,
  },
  messageTextMe: {
    color: COLORS.white,
    fontWeight: '400',
  },
  messageTextOther: {
    color: COLORS.text,
    fontWeight: '400',
  },
  messageMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  editedIndicator: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  editedIndicatorMe: {
    color: 'rgba(255, 255, 255, 0.78)',
  },
  editedIndicatorOther: {
    color: COLORS.textMuted,
  },
  timestampText: {
    fontSize: 10,
  },
  timestampMe: {
    color: 'rgba(255, 255, 255, 0.75)',
  },
  timestampOther: {
    color: COLORS.textMuted,
  },

  // Status Indicators
  statusIndicatorWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 3,
  },
  statusSendingText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  statusSentText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '700',
  },
  statusFailedText: {
    fontSize: 10,
    color: '#FEE2E2',
    fontWeight: '700',
  },
  retryBadge: {
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 4,
  },

  // ── Reactions Row Styles ──
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  reactionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  reactionEmoji: {
    fontSize: 12,
  },
  reactionCount: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 3,
  },

  // ── Empty Conversation ──
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  emptyAvatar: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },

  // ── Bottom Input Bar ──
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  attachButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  attachButtonIcon: {
    fontSize: 18,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 22,
    paddingHorizontal: 16,
    height: 42,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  input: {
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 0,
    height: '100%',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.border,
    opacity: 0.7,
  },
  sendButtonIcon: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: '800',
    marginTop: -2,
  },

  // ── Image Preview Modal ──
  imagePreviewModal: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  imagePreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  previewCancelButton: {
    padding: 6,
  },
  previewCancelText: {
    fontSize: 15,
    color: '#94A3B8',
    fontWeight: '600',
  },
  imagePreviewTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
  },
  previewImageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewBottomBar: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  previewInputWrapper: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 20,
    paddingHorizontal: 14,
    height: 42,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  previewInput: {
    color: COLORS.white,
    fontSize: 15,
  },
  previewSendButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  previewSendButtonDisabled: {
    opacity: 0.7,
  },
  previewSendButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },

  // ── Modal Styles (Shared) ──
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  // ── Context Menu Modal ──
  menuCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  menuHeader: {
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  menuHeaderTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  menuPreviewText: {
    fontSize: 14,
    color: COLORS.text,
    fontStyle: 'italic',
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
  },
  menuOptionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuOptionTextWrapper: {
    flex: 1,
  },
  menuOptionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  menuOptionTitleDestructive: {
    color: '#EF4444',
  },
  menuOptionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  menuDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 2,
  },
  menuCancelButton: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // ── Edit Modal ──
  editCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  editTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  editSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },
  editInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    minHeight: 76,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  editActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  editCancelBtn: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  editCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  editSaveBtn: {
    paddingVertical: 9,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },
  editSaveBtnDisabled: {
    backgroundColor: COLORS.border,
    opacity: 0.7,
  },
  editSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
