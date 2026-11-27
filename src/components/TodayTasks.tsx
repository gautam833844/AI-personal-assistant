import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Check, ArrowUpRight, Repeat } from 'lucide-react-native';
import { Task } from '../types/task';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { formatINR } from '../utils/formatCurrency';

interface TodayTasksProps {
  tasks?: Task[];
  onToggleTask?: (id: string) => void;
  onViewAllPress?: () => void;
}

export const TodayTasks: React.FC<TodayTasksProps> = ({
  tasks = [],
  onToggleTask,
  onViewAllPress,
}) => {
  const { colors, isDark } = useTheme();
  const todayTasks = tasks.filter((t) => t.dateCategory === 'today');
  const completedCount = todayTasks.filter((t) => t.completed).length;
  const progressPct =
    todayTasks.length > 0 ? Math.round((completedCount / todayTasks.length) * 100) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleLeft}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            TODAY'S TASKS
          </Text>
          {todayTasks.length > 0 && (
            <View style={[styles.countPill, { backgroundColor: colors.cardSubtle }]}>
              <Text style={[styles.countPillText, { color: colors.textAccent }]}>
                {completedCount}/{todayTasks.length}
              </Text>
            </View>
          )}
        </View>

        {onViewAllPress && (
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.seeAllBtn, { backgroundColor: colors.cardSubtle }]}
            onPress={onViewAllPress}
            accessibilityRole="button"
            accessibilityLabel="See all tasks"
          >
            <Text style={[styles.seeAllText, { color: colors.textAccent }]}>All Tasks</Text>
            <ArrowUpRight size={13} color={colors.textAccent} />
          </TouchableOpacity>
        )}
      </View>

      {todayTasks.length > 0 && (
        <View style={[styles.progressTrack, { backgroundColor: colors.cardSubtle }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressPct}%`,
                backgroundColor: progressPct === 100 ? colors.success : colors.textAccent,
              },
            ]}
          />
        </View>
      )}

      {todayTasks.length > 0 ? (
        <View style={styles.tasksList}>
          {todayTasks.map((task) => {
            const priorityColor =
              task.priority === 'high'
                ? '#ef4444'
                : task.priority === 'low'
                ? '#16a34a'
                : colors.textAccent;

            return (
              <TouchableOpacity
                key={task.id}
                activeOpacity={0.7}
                style={[
                  styles.taskItem,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => onToggleTask?.(task.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: task.completed }}
              >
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

                <View style={styles.taskBody}>
                  <View style={styles.taskTitleRow}>
                    <View
                      style={[
                        styles.priorityDot,
                        { backgroundColor: priorityColor },
                        task.completed && { opacity: 0.4 },
                      ]}
                    />
                    <Text
                      style={[
                        styles.taskText,
                        { color: colors.textPrimary },
                        task.completed && [
                          styles.taskTextCompleted,
                          { color: colors.textTertiary },
                        ],
                      ]}
                      numberOfLines={2}
                    >
                      {task.title}
                    </Text>
                  </View>

                  {(task.tags?.length || task.amount || (task.recurrence && task.recurrence !== 'none')) ? (
                    <View style={styles.metaRow}>
                      {task.recurrence && task.recurrence !== 'none' && (
                        <View style={[styles.metaChip, { backgroundColor: colors.cardSubtle }]}>
                          <Repeat size={10} color={colors.textSecondary} />
                          <Text style={[styles.metaChipText, { color: colors.textSecondary }]}>
                            {task.recurrence}
                          </Text>
                        </View>
                      )}
                      {task.amount ? (
                        <View
                          style={[
                            styles.metaChip,
                            { backgroundColor: isDark ? 'rgba(52, 211, 153, 0.15)' : colors.successSoft },
                          ]}
                        >
                          <Text style={[styles.amountText, { color: colors.textSuccess }]}>
                            {formatINR(task.amount)}
                          </Text>
                        </View>
                      ) : null}
                      {task.tags?.slice(0, 3).map((tag) => (
                        <View
                          key={tag}
                          style={[styles.metaChip, { backgroundColor: colors.cardSubtle }]}
                        >
                          <Text style={[styles.tagText, { color: colors.textAccent }]}>
                            {tag}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
            No tasks for today — use Quick Capture above to add one!
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  countPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
  },
  seeAllText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  tasksList: {
    gap: SPACING.sm,
  },
  taskItem: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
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
    marginTop: 1,
  },
  taskBody: {
    flex: 1,
    gap: 5,
  },
  taskTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
  },
  taskText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    paddingLeft: 14,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  metaChipText: {
    fontSize: 10.5,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  amountText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
