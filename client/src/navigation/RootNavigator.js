/**
 * RootNavigator.js — Standard React Navigation implementation for MiniChat.
 *
 * Implements:
 *   - Stack Navigator (AuthStack vs AppStack based on authentication state).
 *   - Bottom Tab Navigator (Chats, Contacts, Profile).
 *   - Screen registration for Login, Register, Dashboard, Contacts, Profile, EditProfile, and Chat.
 *   - Full route parameter passing (route.params.conversation).
 *   - Hardware back button support for Android via createNativeStackNavigator.
 *   - Deep-linking navigation reference for notification taps.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';

import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ContactsScreen from '../screens/ContactsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ChatScreen from '../screens/ChatScreen';

export const navigationRef = createNavigationContainerRef();

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ─── Bottom Tab Navigator (Chats ↔ Contacts ↔ Profile) ───────────────────────
function MainTabNavigator() {
  const { totalUnread } = useChat();

  return (
    <Tab.Navigator
      initialRouteName="Chats"
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tab.Screen
        name="Chats"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Chats',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>💬</Text>
          ),
          tabBarBadge:
            totalUnread > 0
              ? totalUnread > 9
                ? '9+'
                : totalUnread
              : undefined,
          tabBarBadgeStyle: styles.tabBadge,
        }}
      />
      <Tab.Screen
        name="Contacts"
        component={ContactsScreen}
        options={{
          tabBarLabel: 'Contacts',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>👥</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Auth Stack (Unauthenticated users only) ─────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// ─── App Stack (Authenticated users only) ────────────────────────────────────
function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerShown: false,
        animation: Platform.OS === 'android' ? 'fade_from_bottom' : 'default',
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    </Stack.Navigator>
  );
}

// ─── Root Navigator with Notification Response Listener ──────────────────────
export default function RootNavigator() {
  const { user } = useAuth();
  const { conversations } = useChat();

  // Listen for notification taps and navigate directly to the conversation
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const conversationId =
          response.notification.request.content.data?.conversationId;
        if (conversationId && navigationRef.isReady()) {
          const targetConv = conversations.find((c) => c.id === conversationId);
          if (targetConv) {
            navigationRef.navigate('Chat', { conversation: targetConv });
          }
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [conversations]);

  return (
    <NavigationContainer ref={navigationRef}>
      {!user ? <AuthStack /> : <AppStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 8,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  tabIcon: {
    fontSize: 20,
  },
  tabBadge: {
    backgroundColor: '#EF4444',
    fontSize: 10,
    fontWeight: '700',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    lineHeight: 16,
  },
});
