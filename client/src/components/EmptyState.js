import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function EmptyState({ onAddHabit, onResetSampleHabits }) {
  return (
    <View style={[styles.container, SHADOWS.sm]}>
      {/* Icon Badge */}
      <View style={styles.iconCircle}>
        <Text style={styles.iconText}>🌱</Text>
      </View>

      {/* Message */}
      <Text style={styles.title}>No habits yet</Text>
      <Text style={styles.subtitle}>
        Start building your daily consistency! Add your first habit or load sample habits to get started.
      </Text>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={onAddHabit}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>+ Add First Habit</Text>
        </TouchableOpacity>

        {onResetSampleHabits && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onResetSampleHabits}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>Load Sample Habits</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 28,
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  iconText: {
    fontSize: 28,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
    maxWidth: 280,
  },
  actionsContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 10,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '100%',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: '600',
  },
});
