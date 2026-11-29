import React, { useState } from 'react';
import { StyleSheet, View, SafeAreaView, Platform, StatusBar as RNStatusBar } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from './src/constants/theme';
import DashboardScreen from './src/screens/DashboardScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import BottomNav from './src/components/BottomNav';
import PlaceholderTab from './src/components/PlaceholderTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const renderContent = () => {
    switch (activeTab) {
      case 'history':
      case 'progress':
        return <HistoryScreen onNavigateToHome={() => setActiveTab('home')} />;
      case 'profile':
        return (
          <PlaceholderTab
            title="Profile & Settings"
            icon="👤"
            description="Manage your account preferences, habit reminders, and notifications."
            onBackHome={() => setActiveTab('home')}
          />
        );
      case 'home':
      default:
        return <DashboardScreen onNavigateToTab={setActiveTab} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        {/* Main Content Area */}
        <View style={styles.mainContent}>{renderContent()}</View>

        {/* Persistent Bottom Navigation */}
        <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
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
