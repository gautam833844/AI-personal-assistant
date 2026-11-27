import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Check, Flame, Plus } from 'lucide-react-native';
import { Habit } from '../types/habit';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { getLocalDateString } from '../utils/dateUtils';

interface HabitStreakCardProps {
  habits: Habit[];
  onToggleHabitToday: (habitId: string) => void;
  onAddHabit?: () => void;
}

export const HabitStreakCard: React.FC<HabitStreakCardProps> = ({
  habits,
  onToggleHabitToday,
  onAddHabit,
}) => {
  const { colors, isDark } = useTheme();
  const todayStr = getLocalDateString();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Flame size={18} color="#ea580c" />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Daily Habits & Streaks
          </Text>
        </View>
        {onAddHabit && (
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.addBtn, { backgroundColor: colors.cardSubtle }]}
            onPress={onAddHabit}
          >
            <Plus size={14} color={colors.textSecondary} style={{ marginRight: 2 }} />
            <Text style={[styles.addBtnText, { color: colors.textSecondary }]}>Manage</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Habits List */}
      <View style={styles.habitsList}>
        {habits.map((habit) => {
          const isDoneToday = habit.completedDates.includes(todayStr);
          const habitColor = habit.color || colors.textAccent;

          return (
            <TouchableOpacity
              key={habit.id}
              activeOpacity={0.8}
              style={[
                styles.habitRow,
                { backgroundColor: colors.cardSubtle },
                isDoneToday && {
                  backgroundColor: isDark ? '#172033' : colors.bgApp,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => onToggleHabitToday(habit.id)}
            >
              <View style={styles.leftSide}>
                {/* Check Circle */}
                <View
                  style={[
                    styles.checkCircle,
                    {
                      borderColor: colors.checkboxBorder,
                      backgroundColor: colors.card,
                    },
                    isDoneToday && { backgroundColor: habitColor, borderColor: habitColor },
                  ]}
                >
                  {isDoneToday && <Check size={14} color="#ffffff" strokeWidth={3} />}
                </View>

                {/* Title */}
                <View style={styles.nameWrap}>
                  <Text
                    style={[
                      styles.habitTitle,
                      { color: isDoneToday ? colors.textSecondary : colors.textPrimary },
                    ]}
                  >
                    {habit.title}
                  </Text>
                  <Text style={[styles.streakSub, { color: colors.textTertiary }]}>
                    Best: {habit.bestStreak} days
                  </Text>
                </View>
              </View>

              {/* Streak Badge */}
              <View
                style={[
                  styles.streakBadge,
                  { backgroundColor: isDark ? '#3a1f10' : '#fff7ed' },
                ]}
              >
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
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    shadowColor: '#000000',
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
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  addBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  habitsList: {
    gap: SPACING.sm,
  },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.sm + 3,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'transparent',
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
  },
  streakSub: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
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
