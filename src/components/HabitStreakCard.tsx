import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Check, Flame, Droplet, Dumbbell, BookOpen, Code, Sparkles, Plus } from 'lucide-react-native';
import { Habit } from '../types/habit';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface HabitStreakCardProps {
  habits: Habit[];
  onToggleHabitToday: (habitId: string) => void;
  onAddHabit?: () => void;
}

const getHabitIcon = (iconName?: string) => {
  switch (iconName) {
    case 'Droplet':
      return Droplet;
    case 'Dumbbell':
      return Dumbbell;
    case 'BookOpen':
      return BookOpen;
    case 'Code':
      return Code;
    default:
      return Sparkles;
  }
};

export const HabitStreakCard: React.FC<HabitStreakCardProps> = ({
  habits,
  onToggleHabitToday,
  onAddHabit,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Flame size={18} color="#ea580c" />
          <Text style={styles.cardTitle}>Daily Habits & Streaks</Text>
        </View>
        {onAddHabit && (
          <TouchableOpacity activeOpacity={0.7} style={styles.addBtn} onPress={onAddHabit}>
            <Plus size={14} color={COLORS.textSecondary} style={{ marginRight: 2 }} />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Habits List */}
      <View style={styles.habitsList}>
        {habits.map((habit) => {
          const isDoneToday = habit.completedDates.includes(todayStr);
          const Icon = getHabitIcon(habit.iconName);
          const habitColor = habit.color || COLORS.textAccent;

          return (
            <TouchableOpacity
              key={habit.id}
              activeOpacity={0.8}
              style={[styles.habitRow, isDoneToday && styles.habitRowDone]}
              onPress={() => onToggleHabitToday(habit.id)}
            >
              <View style={styles.leftSide}>
                {/* Check Circle */}
                <View
                  style={[
                    styles.checkCircle,
                    isDoneToday && { backgroundColor: habitColor, borderColor: habitColor },
                  ]}
                >
                  {isDoneToday && <Check size={14} color="#ffffff" strokeWidth={3} />}
                </View>

                {/* Icon & Title */}
                <View style={styles.nameWrap}>
                  <Text style={[styles.habitTitle, isDoneToday && styles.habitTitleDone]}>
                    {habit.title}
                  </Text>
                  <Text style={styles.streakSub}>Best: {habit.bestStreak} days</Text>
                </View>
              </View>

              {/* Streak Badge */}
              <View style={styles.streakBadge}>
                <Flame size={13} color="#ea580c" />
                <Text style={styles.streakNumber}>{habit.currentStreak}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.cardSubtle,
  },
  addBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  habitsList: {
    gap: SPACING.sm,
  },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardSubtle,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  habitRowDone: {
    backgroundColor: '#f8fafc',
    borderColor: COLORS.border,
  },
  leftSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    flex: 1,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    borderColor: COLORS.checkboxBorder,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameWrap: {
    flex: 1,
    gap: 1,
  },
  habitTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  habitTitleDone: {
    color: COLORS.textSecondary,
  },
  streakSub: {
    fontSize: 10.5,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff7ed',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    gap: 3,
  },
  streakNumber: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ea580c',
  },
});
