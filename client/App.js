/**
 * App.js — MiniChat root component.
 *
 * Auth flow:
 *   isLoading  → SplashScreen (restoring session from AsyncStorage)
 *   user=null  → LoginScreen / RegisterScreen
 *   user≠null  → Full chat dashboard (Chats | Contacts | Profile) with ChatScreen
 */

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  Platform,
  StatusBar as RNStatusBar,
  ActivityIndicator,
  Text,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { COLORS } from './src/constants/theme';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ChatProvider, useChat } from './src/context/ChatContext';

// Auth screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

// App screens
import DashboardScreen from './src/screens/DashboardScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ChatScreen from './src/screens/ChatScreen';
import BottomNav from './src/components/BottomNav';

// ─── Splash / loading state ──────────────────────────────────────────────────
function SplashScreen() {
  return (
    <View style={splashStyles.container}>
      <Text style={splashStyles.icon}>💬</Text>
      <Text style={splashStyles.title}>MiniChat</Text>
      <ActivityIndicator
        color={COLORS.primaryLight}
        size="large"
        style={{ marginTop: 32 }}
      />
    </View>
  );
}

const splashStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 56, marginBottom: 12 },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.8,
  },
});

// ─── Auth navigator (Login ↔ Register) ──────────────────────────────────────
function AuthNavigator() {
  const [authScreen, setAuthScreen] = useState('login');

  if (authScreen === 'register') {
    return (
      <RegisterScreen
        onGoToLogin={() => setAuthScreen('login')}
      />
    );
  }

  return (
    <LoginScreen
      onGoToRegister={() => setAuthScreen('register')}
    />
  );
}

// ─── Main app navigator (after login) ───────────────────────────────────────
function AppNavigator() {
  const [activeTab, setActiveTab] = useState('chats');
  const [selectedConversation, setSelectedConversation] = useState(null);

  const { totalUnread, getOrCreateConversation } = useChat();

  // If a conversation is selected, display the individual Chat Screen
  if (selectedConversation) {
    return (
      <ChatScreen
        conversation={selectedConversation}
        onBack={() => setSelectedConversation(null)}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'contacts':
        return (
          <ContactsScreen
            onStartChatWith={async (contact) => {
              const conv = await getOrCreateConversation(contact);
              setSelectedConversation(conv);
            }}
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
        return (
          <DashboardScreen
            onNavigateToTab={setActiveTab}
            onSelectConversation={(conv) => setSelectedConversation(conv)}
          />
        );
    }
  };

  return (
    <View style={appStyles.container}>
      <View style={appStyles.mainContent}>{renderContent()}</View>
      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalUnread={totalUnread}
      />
    </View>
  );
}

const appStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  mainContent: { flex: 1 },
});

// ─── Authenticated Wrapper with ChatProvider ────────────────────────────────
function AuthenticatedApp() {
  return (
    <ChatProvider>
      <AppNavigator />
    </ChatProvider>
  );
}

// ─── Root — reads auth state and routes accordingly ──────────────────────────
function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <SplashScreen />;
  if (!user)     return <AuthNavigator />;
  return         <AuthenticatedApp />;
}

// ─── App entry point — wraps everything in AuthProvider ──────────────────────
export default function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="auto" />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
});
