import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { COLORS } from '../constants/theme';
import Avatar from '../components/Avatar';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { SAMPLE_CONTACTS } from '../data/conversations';

export default function ContactsScreen({ onStartChatWith }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContacts = useMemo(() => {
    return SAMPLE_CONTACTS.filter((c) =>
      c.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
  }, [searchQuery]);

  const handlePressContact = (contact) => {
    if (onStartChatWith) {
      onStartChatWith(contact);
    } else {
      const msg = `Start conversation with ${contact.name}?`;
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('MiniChat Contact', msg, [{ text: 'OK' }]);
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Screen Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Contacts</Text>
          <Text style={styles.headerSubtitle}>
            {SAMPLE_CONTACTS.length} contacts available
          </Text>
        </View>
        <View style={styles.inviteBadge}>
          <Text style={styles.inviteBadgeText}>+ Invite</Text>
        </View>
      </View>

      {/* Contact Search Bar */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
        placeholder="Search contacts..."
      />

      {/* Contacts List */}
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
              <Text style={styles.contactStatus}>{item.status}</Text>
            </View>

            <TouchableOpacity
              style={styles.chatButton}
              onPress={() => handlePressContact(item)}
              activeOpacity={0.7}
            >
              <Text style={styles.chatButtonIcon}>💬</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="👥"
            title="No contacts found"
            description={`No contacts match "${searchQuery}"`}
            actionLabel="Clear Search"
            onAction={() => setSearchQuery('')}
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
  inviteBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  inviteBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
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
  contactStatus: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  chatButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
