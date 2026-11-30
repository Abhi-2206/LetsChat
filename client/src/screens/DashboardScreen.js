import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { COLORS } from '../constants/theme';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import ChatItem from '../components/ChatItem';
import EmptyState from '../components/EmptyState';
import Avatar from '../components/Avatar';
import { SAMPLE_CONVERSATIONS, CURRENT_USER } from '../data/conversations';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

export default function DashboardScreen({
  navigation,
  onNavigateToTab,
  onSelectConversation,
}) {
  const { user } = useAuth();
  const { conversations } = useChat();

  const activeUser = useMemo(() => {
    if (!user) return CURRENT_USER;
    return {
      ...CURRENT_USER,
      name: user.fullName || CURRENT_USER.name,
      username: user.username || 'alexmorgan',
      avatarInitials: user.avatarInitials || CURRENT_USER.avatarInitials,
      email: user.email || CURRENT_USER.email,
    };
  }, [user]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'unread' | 'online'

  // Online contacts for quick story/active bar
  const onlineUsers = useMemo(() => {
    return conversations.filter((c) => c.isOnline);
  }, [conversations]);

  // Filter conversations by search query and category pill
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      // Name match
      const matchesSearch = c.name
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());

      // Filter pill match
      if (!matchesSearch) return false;
      if (filterMode === 'unread') return c.unreadCount > 0;
      if (filterMode === 'online') return c.isOnline;
      return true;
    });
  }, [conversations, searchQuery, filterMode]);

  const totalUnread = useMemo(() => {
    return conversations.reduce((acc, c) => acc + c.unreadCount, 0);
  }, [conversations]);

  const handleSelectConversation = (conv) => {
    if (navigation?.navigate) {
      navigation.navigate('Chat', { conversation: conv });
      return;
    }
    if (onSelectConversation) {
      onSelectConversation(conv);
    }
  };

  const handleNewChat = () => {
    if (navigation?.navigate) {
      navigation.navigate('Contacts');
      return;
    }
    if (onNavigateToTab) {
      onNavigateToTab('contacts');
    }
  };

  return (
    <View style={styles.container}>
      {/* 1. Header with MiniChat branding and profile avatar */}
      <Header
        title="MiniChat"
        subtitle={`${onlineUsers.length} friends online`}
        currentUser={activeUser}
        onPressProfile={() => {
          if (navigation?.navigate) {
            navigation.navigate('Profile');
          } else if (onNavigateToTab) {
            onNavigateToTab('profile');
          }
        }}
        onPressNewChat={handleNewChat}
      />

      {/* 2. Search Bar for filtering conversations */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
        placeholder="Search conversations by contact..."
      />

      {/* Main Content Area */}
      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChatItem
            conversation={item}
            onPress={handleSelectConversation}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* 3. Active Friends Horizontal Carousel (visible when not actively searching) */}
            {searchQuery === '' && (
              <View style={styles.activeUsersSection}>
                <Text style={styles.sectionSubtitle}>Online Now</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.activeUsersScroll}
                >
                  {/* Current User Story Item */}
                  <TouchableOpacity
                    style={styles.activeUserItem}
                    onPress={() => onNavigateToTab && onNavigateToTab('profile')}
                    activeOpacity={0.8}
                  >
                    <View style={styles.myStoryWrapper}>
                      <Avatar
                        initials={activeUser.avatarInitials}
                        size={48}
                        backgroundColor={COLORS.primaryLight}
                        textColor={COLORS.primaryDark}
                      />
                      <View style={styles.addStoryPlusBadge}>
                        <Text style={styles.addStoryPlusText}>+</Text>
                      </View>
                    </View>
                    <Text style={styles.activeUserName} numberOfLines={1}>
                      Your Story
                    </Text>
                  </TouchableOpacity>

                  {/* Online Contacts */}
                  {onlineUsers.map((user) => (
                    <TouchableOpacity
                      key={`online_${user.id}`}
                      style={styles.activeUserItem}
                      onPress={() => handleSelectConversation(user)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.activeAvatarRing}>
                        <Avatar
                          initials={user.avatarInitials}
                          size={46}
                          backgroundColor={user.avatarBg}
                          textColor={user.avatarColor}
                          isOnline={true}
                          showStatus={true}
                        />
                      </View>
                      <Text style={styles.activeUserName} numberOfLines={1}>
                        {user.name.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* 4. Filter Pills and Category Counter */}
            <View style={styles.filterPillsRow}>
              <TouchableOpacity
                style={[
                  styles.filterPill,
                  filterMode === 'all' && styles.filterPillActive,
                ]}
                onPress={() => setFilterMode('all')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    filterMode === 'all' && styles.filterPillTextActive,
                  ]}
                >
                  All ({conversations.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterPill,
                  filterMode === 'unread' && styles.filterPillActive,
                ]}
                onPress={() => setFilterMode('unread')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    filterMode === 'unread' && styles.filterPillTextActive,
                  ]}
                >
                  Unread {totalUnread > 0 ? `(${totalUnread})` : ''}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterPill,
                  filterMode === 'online' && styles.filterPillActive,
                ]}
                onPress={() => setFilterMode('online')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    filterMode === 'online' && styles.filterPillTextActive,
                  ]}
                >
                  Online ({onlineUsers.length})
                </Text>
              </TouchableOpacity>
            </View>

            {/* Section Header */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>
                {searchQuery
                  ? `Search Results (${filteredConversations.length})`
                  : filterMode === 'unread'
                  ? 'Unread Messages'
                  : 'Recent Conversations'}
              </Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <EmptyState
            icon={searchQuery ? '🔍' : '💬'}
            title={
              searchQuery
                ? `No contact matches "${searchQuery}"`
                : 'No conversations found'
            }
            description={
              searchQuery
                ? 'Check spelling or try searching another name.'
                : 'Start a conversation with one of your contacts.'
            }
            actionLabel={searchQuery ? 'Clear Search' : 'Find Contacts'}
            onAction={
              searchQuery
                ? () => setSearchQuery('')
                : () => onNavigateToTab && onNavigateToTab('contacts')
            }
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: 24,
  },
  activeUsersSection: {
    backgroundColor: COLORS.card,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  activeUsersScroll: {
    paddingHorizontal: 16,
    gap: 14,
  },
  activeUserItem: {
    alignItems: 'center',
    width: 62,
  },
  myStoryWrapper: {
    position: 'relative',
    marginBottom: 4,
  },
  addStoryPlusBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: COLORS.primary,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  addStoryPlusText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 14,
  },
  activeAvatarRing: {
    padding: 2,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginBottom: 4,
  },
  activeUserName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  filterPillsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterPillTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: -0.2,
  },
});
