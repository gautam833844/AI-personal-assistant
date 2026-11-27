import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Check, Clock, Calendar } from 'lucide-react-native';
import { Reminder } from '../types/reminder';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface ReminderCardProps {
  reminder: Reminder;
  onToggleComplete: (id: string) => void;
  onPress: () => void;
}

export const ReminderCard: React.FC<ReminderCardProps> = ({
  reminder,
  onToggleComplete,
  onPress,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      style={[
        styles.card,
        {
          backgroundColor: reminder.completed
            ? isDark
              ? '#111827'
              : '#fafbfc'
            : colors.card,
          borderColor: reminder.completed ? colors.borderSubtle : colors.border,
        },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Reminder: ${reminder.title}`}
    >
      {/* Checkbox */}
      <TouchableOpacity
        activeOpacity={0.7}
        style={[
          styles.checkbox,
          {
            borderColor: colors.checkboxBorder,
            backgroundColor: colors.card,
          },
          reminder.completed && {
            backgroundColor: colors.textAccent,
            borderColor: colors.textAccent,
          },
        ]}
        onPress={() => onToggleComplete(reminder.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: reminder.completed }}
      >
        {reminder.completed && (
          <Check size={14} color="#ffffff" strokeWidth={3} />
        )}
      </TouchableOpacity>

      {/* Reminder Content */}
      <View style={styles.contentWrap}>
        <Text
          style={[
            styles.title,
            { color: colors.textPrimary },
            reminder.completed && {
              color: colors.textTertiary,
              textDecorationLine: 'line-through',
            },
          ]}
          numberOfLines={2}
        >
          {reminder.title}
        </Text>

        {/* Meta Info */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Calendar size={12} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {reminder.dateLabel}
            </Text>
          </View>

          <Text style={[styles.metaDot, { color: colors.textTertiary }]}>•</Text>

          <View style={styles.metaItem}>
            <Clock size={12} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {reminder.time}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  contentWrap: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  metaDot: {
    fontSize: 12,
  },
});
