import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function HabitItem({ habit, onToggle }) {
  const { id, title, target, category, icon, completed } = habit;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        completed && styles.containerCompleted,
        SHADOWS.sm,
      ]}
      onPress={() => onToggle(id)}
      activeOpacity={0.7}
    >
      {/* Habit Icon Badge */}
      <View
        style={[
          styles.iconContainer,
          completed && styles.iconContainerCompleted,
        ]}
      >
        <Text style={styles.iconText}>{icon}</Text>
      </View>

      {/* Habit Details */}
      <View style={styles.infoContainer}>
        <Text
          style={[
            styles.titleText,
            completed && styles.titleTextCompleted,
          ]}
        >
          {title}
        </Text>
        <Text style={styles.metaText}>
          {target} {category ? `• ${category}` : ''}
        </Text>
      </View>

      {/* Custom Checkbox */}
      <View
        style={[
          styles.checkbox,
          completed ? styles.checkboxChecked : styles.checkboxUnchecked,
        ]}
      >
        {completed && <Text style={styles.checkmarkText}>✓</Text>}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  containerCompleted: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    opacity: 0.88,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iconContainerCompleted: {
    backgroundColor: COLORS.borderLight,
  },
  iconText: {
    fontSize: 22,
  },
  infoContainer: {
    flex: 1,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  titleTextCompleted: {
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  checkboxUnchecked: {
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  checkmarkText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: -1,
  },
});
