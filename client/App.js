/**
 * App.js — MiniChat root component.
 *
 * Implements:
 *   - SafeAreaProvider for native safe area inset management.
 *   - AuthProvider (local AsyncStorage session restoration).
 *   - ChatProvider (messages, conversations, drafts, notifications).
 *   - SplashScreen during asynchronous startup.
 *   - Standard React Navigation (RootNavigator) with Stack and Bottom Tabs.
 */

import React from 'react';
import {
  StyleSheet,
  View,
  ActivityIndicator,
  Text,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { COLORS } from './src/constants/theme';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ChatProvider } from './src/context/ChatContext';
import RootNavigator from './src/navigation/RootNavigator';

// ─── Splash / Loading State ──────────────────────────────────────────────────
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

function AppContent() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  return <RootNavigator />;
}

// ─── App Entry Point ─────────────────────────────────────────────────────────
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthProvider>
        <ChatProvider>
          <AppContent />
        </ChatProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
