/**
 * ContactsScreen.js — Displays locally registered demo users and contacts.
 *
 * Features:
 *   - Loads available users from AsyncStorage via `getRegisteredContacts`.
 *   - Prevents users from adding/chatting with themselves.
 *   - Live search by contact full name or username.
 *   - Starts conversation on selection.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../constants/theme';
import Avatar from '../components/Avatar';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { getRegisteredContacts } from '../utils/authStorage';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

export default function ContactsScreen({ navigation, onStartChatWith }) {
  const { user } = useAuth();
  const { getOrCreateConversation } = useChat();
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // ─── Load registered demo users on mount & when user changes ───────────────
  useEffect(() => {
    let isMounted = true;
    const fetchContacts = async () => {
      try {
        const loadedContacts = await getRegisteredContacts(user?.id);
        if (isMounted) {
          // Double-check prevention of current user in contacts list
          const filtered = loadedContacts.filter(
            (c) =>
              c.id !== user?.id &&
              c.username?.toLowerCase() !== user?.username?.toLowerCase()
          );
          setContacts(filtered);
        }
      } catch (err) {
        console.warn('Failed to load registered contacts:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchContacts();
    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.username]);

  // ─── Filter by Name or Username ────────────────────────────────────────────
  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;

    return contacts.filter((c) => {
      const nameMatch = c.name?.toLowerCase().includes(q);
      const usernameMatch = c.username?.toLowerCase().includes(q);
      return nameMatch || usernameMatch;
    });
  }, [contacts, searchQuery]);

  const handlePressContact = async (contact) => {
    if (onStartChatWith) {
      onStartChatWith(contact);
    } else if (navigation?.navigate) {
      const conv = await getOrCreateConversation(contact);
      navigation.navigate('Chat', { conversation: conv });
    }
  };

  return (
    <View style={styles.container}>
      {/* Screen Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Contacts</Text>
          <Text style={styles.headerSubtitle}>
            {contacts.length} registered {contacts.length === 1 ? 'user' : 'users'} available
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>@{user?.username || 'me'}</Text>
        </View>
      </View>

      {/* Contact Search Bar (by Name or Username) */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
        placeholder="Search by name or @username..."
      />

      {/* Contacts List or Loading State */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading contacts...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredContacts}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.contactCard}
              onPress={() => handlePressContact(item)}
              activeOpacity={0.7}
            >
              <Avatar
                initials={item.avatarInitials}
                size={48}
                backgroundColor={item.avatarBg}
                textColor={item.avatarColor}
                isOnline={item.isOnline}
                showStatus={true}
              />

              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{item.name}</Text>
                <Text style={styles.contactUsername}>@{item.username}</Text>
              </View>

              <TouchableOpacity
                style={styles.chatButton}
                onPress={() => handlePressContact(item)}
                activeOpacity={0.7}
                accessibilityLabel={`Chat with ${item.name}`}
              >
                <Text style={styles.chatButtonIcon}>💬</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="👥"
              title="No contacts found"
              description={
                searchQuery
                  ? `No contacts match "${searchQuery}"`
                  : 'No other registered users found yet.'
              }
              actionLabel={searchQuery ? 'Clear Search' : undefined}
              onAction={searchQuery ? () => setSearchQuery('') : undefined}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  badge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  listContent: {
    paddingVertical: 12,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  contactInfo: {
    flex: 1,
    marginLeft: 14,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  contactUsername: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
  },
  chatButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatButtonIcon: {
    fontSize: 16,
  },
});
