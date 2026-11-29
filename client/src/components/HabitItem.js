import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function HabitItem({ habit, onToggle, onDelete }) {
  const { id, title, target, category, icon, completed } = habit;

  return (
    <View
      style={[
        styles.container,
        completed && styles.containerCompleted,
        SHADOWS.sm,
      ]}
    >
      {/* Main tap area for toggling habit completion */}
      <TouchableOpacity
        style={styles.mainTouchable}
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
          <Text style={styles.iconText}>{icon || '✨'}</Text>
        </View>

        {/* Habit Details */}
        <View style={styles.infoContainer}>
          <Text
            style={[
              styles.titleText,
              completed && styles.titleTextCompleted,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text
            style={[
              styles.metaText,
              completed && styles.metaTextCompleted,
            ]}
            numberOfLines={1}
          >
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

      {/* Delete Habit Button */}
      {onDelete ? (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete(id, title)}
          activeOpacity={0.6}
          hitSlop={{ top: 8, bottom: 8, left: 6, right: 8 }}
          accessibilityLabel={`Delete ${title}`}
        >
          <Text style={styles.deleteButtonText}>✕</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    marginHorizontal: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingLeft: 14,
    paddingRight: 10,
    paddingVertical: 12,
  },
  containerCompleted: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.borderLight,
    opacity: 0.85,
  },
  mainTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconContainerCompleted: {
    backgroundColor: COLORS.borderLight,
  },
  iconText: {
    fontSize: 22,
  },
  infoContainer: {
    flex: 1,
    marginRight: 10,
  },
  titleText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    letterSpacing: -0.2,
    marginBottom: 3,
  },
  titleTextCompleted: {
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  metaTextCompleted: {
    color: COLORS.textMuted,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxUnchecked: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  checkmarkText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
    marginTop: -1,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  deleteButtonText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
});
