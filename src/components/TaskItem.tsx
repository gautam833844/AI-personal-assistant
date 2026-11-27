import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Check, Clock, Calendar, Repeat, Trash2 } from 'lucide-react-native';
import { Task, PriorityType } from '../types/task';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
}

const getPriorityConfig = (priority: PriorityType, isDark: boolean) => {
  switch (priority) {
    case 'high':
      return {
        label: 'High',
        color: isDark ? '#fb7185' : '#e11d48',
        bg: isDark ? 'rgba(225, 29, 72, 0.18)' : '#ffe4e6',
      };
    case 'low':
      return {
        label: 'Low',
        color: isDark ? '#34d399' : '#16a34a',
        bg: isDark ? 'rgba(22, 163, 74, 0.18)' : '#dcfce7',
      };
    case 'normal':
    default:
      return {
        label: 'Normal',
        color: isDark ? '#38bdf8' : '#2563eb',
        bg: isDark ? 'rgba(37, 99, 235, 0.18)' : '#eff6ff',
      };
  }
};

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete }) => {
  const { colors, isDark } = useTheme();
  const priorityConfig = getPriorityConfig(task.priority, isDark);

  const handleDelete = () => {
    if (!onDelete) return;
    Alert.alert('Delete Task', `Remove "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(task.id) },
    ]);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: task.completed
            ? isDark
              ? '#111827'
              : '#fafbfc'
            : colors.card,
          borderColor: task.completed ? colors.borderSubtle : colors.border,
        },
      ]}
      onPress={() => onToggle(task.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: task.completed }}
    >
      {/* Checkbox */}
      <View
        style={[
          styles.checkbox,
          {
            borderColor: colors.checkboxBorder,
            backgroundColor: colors.card,
          },
          task.completed && {
            backgroundColor: colors.textAccent,
            borderColor: colors.textAccent,
          },
        ]}
      >
        {task.completed && <Check size={14} color="#ffffff" strokeWidth={3} />}
      </View>

      {/* Task Content */}
      <View style={styles.contentWrap}>
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.title,
              { color: colors.textPrimary },
              task.completed && {
                color: colors.textTertiary,
                textDecorationLine: 'line-through',
              },
            ]}
          >
            {task.title}
          </Text>

          {onDelete && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleDelete}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${task.title}`}
            >
              <Trash2 size={14} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Meta details (Time, Date, Priority) */}
        <View style={styles.metaRow}>
          {task.time ? (
            <View style={styles.metaItem}>
              <Clock size={12} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {task.time}
              </Text>
            </View>
          ) : null}

          {task.dateLabel && task.dateCategory === 'upcoming' ? (
            <View style={styles.metaItem}>
              <Calendar size={12} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {task.dateLabel}
              </Text>
            </View>
          ) : null}

          <View style={[styles.priorityBadge, { backgroundColor: priorityConfig.bg }]}>
            <Text style={[styles.priorityText, { color: priorityConfig.color }]}>
              {priorityConfig.label}
            </Text>
          </View>

          {task.recurrence && task.recurrence !== 'none' && (
            <View style={[styles.recurrenceBadge, { backgroundColor: colors.cardSubtle }]}>
              <Repeat size={10} color={colors.textSecondary} style={{ marginRight: 2 }} />
              <Text style={[styles.recurrenceText, { color: colors.textSecondary }]}>
                {task.recurrence}
              </Text>
            </View>
          )}

          {task.amount ? (
            <View
              style={[
                styles.amountBadge,
                { backgroundColor: isDark ? 'rgba(52, 211, 153, 0.15)' : colors.successSoft },
              ]}
            >
              <Text style={[styles.amountText, { color: colors.textSuccess }]}>
                {formatINR(task.amount)}
              </Text>
            </View>
          ) : null}

          {task.tags && task.tags.length > 0 && (
            <View style={styles.tagsWrap}>
              {task.tags.map((t) => (
                <View
                  key={t}
                  style={[styles.tagItem, { backgroundColor: colors.cardSubtle }]}
                >
                  <Text style={[styles.tagItemText, { color: colors.textAccent }]}>
                    {t}
                  </Text>
                </View>
              ))}
            </View>
          )}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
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
  priorityBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  priorityText: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  recurrenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  recurrenceText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  amountBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  amountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tagItem: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  tagItemText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
