import React, { useState } from 'react';
import { StyleSheet, View, SafeAreaView, Platform, StatusBar as RNStatusBar } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from './src/constants/theme';
import DashboardScreen from './src/screens/DashboardScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import BottomNav from './src/components/BottomNav';
import { SAMPLE_CONVERSATIONS } from './src/data/conversations';

export default function App() {
  const [activeTab, setActiveTab] = useState('chats');

  // Compute total unread messages count for bottom navigation badge
  const totalUnread = SAMPLE_CONVERSATIONS.reduce(
    (acc, curr) => acc + (curr.unreadCount || 0),
    0
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'contacts':
        return (
          <ContactsScreen
            onStartChatWith={() => setActiveTab('chats')}
          />
        );
      case 'profile':
        return (
          <ProfileScreen
            onBackToChats={() => setActiveTab('chats')}
          />
        );
      case 'chats':
      default:
        return <DashboardScreen onNavigateToTab={setActiveTab} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={COLORS.card} />
      <View style={styles.container}>
        {/* Main Messenger Content Area */}
        <View style={styles.mainContent}>{renderContent()}</View>

        {/* Bottom Navigation Bar: Chats, Contacts, Profile */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          totalUnread={totalUnread}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  mainContent: {
    flex: 1,
  },
});
