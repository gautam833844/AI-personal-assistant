import React, { useState, useEffect, useMemo } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Header } from '../components/Header';
import { QuickCaptureBar } from '../components/QuickCaptureBar';
import { AskMeCard } from '../components/AskMeCard';
import { TodayTasks } from '../components/TodayTasks';
import { TodayFinanceCard } from '../components/TodayFinanceCard';
import { HabitStreakCard } from '../components/HabitStreakCard';
import { Task } from '../types/task';
import { Habit } from '../types/habit';
import { Expense } from '../types/expense';
import { DailyRoutineState } from '../types/routine';
import {
  INITIAL_DAILY_ROUTINE,
  getCurrentAndNextRoutine,
  formatTime12Hour,
} from '../data/sampleRoutine';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import {
  Palette,
  CalendarDays,
  Flame,
  Compass,
  Bell,
  Clock,
  ChevronRight,
} from 'lucide-react-native';

interface HomeScreenProps {
  userName?: string;
  tasks?: Task[];
  onToggleTask?: (id: string) => void;
  onAddTask?: (task: Omit<Task, 'id' | 'completed'>) => void;
  onOpenAssistant?: (initialQuery?: string) => void;
  // Finance integration
  todaySpent?: number;
  monthlySpent?: number;
  monthlyLimit?: number;
  onAddExpense?: (expense: Omit<Expense, 'id'>) => void;
  onAddExpensePress?: () => void;
  onViewFinancePress?: () => void;
  // Habit streaks integration
  habits?: Habit[];
  onToggleHabitToday?: (id: string) => void;
  onViewLifeHubPress?: () => void;
  // Routine integration
  routineState?: DailyRoutineState;
  onOpenRoutine?: () => void;
  // Quick tools navigation
  onOpenWhiteboard?: () => void;
  onOpenCalendar?: () => void;
  onOpenPlans?: () => void;
  onViewTasksPress?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  userName = 'Gautam',
  tasks = [],
  onToggleTask,
  onAddTask,
  onOpenAssistant,
  todaySpent = 0,
  monthlySpent = 0,
  monthlyLimit = 20000,
  onAddExpense,
  onAddExpensePress = () => {},
  onViewFinancePress = () => {},
  habits = [],
  onToggleHabitToday = () => {},
  onViewLifeHubPress = () => {},
  routineState = INITIAL_DAILY_ROUTINE,
  onOpenRoutine = () => {},
  onOpenWhiteboard = () => {},
  onOpenCalendar = () => {},
  onOpenPlans = () => {},
  onViewTasksPress = () => {},
}) => {
  const { colors, isDark } = useTheme();
  const [nowTick, setNowTick] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowTick(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const { current: currentRoutine, next: nextRoutine } = useMemo(
    () => getCurrentAndNextRoutine(routineState.items, nowTick),
    [routineState.items, nowTick]
  );

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: colors.bgApp }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* 1. Header with Moon/Sun Theme Toggle */}
      <Header userName={userName} />

      {/* 2. Zero-Cost Offline Quick Capture Bar */}
      <QuickCaptureBar
        onAddExpense={onAddExpense}
        onAddTask={onAddTask}
      />

      {/* 3. Quick Tools Row (Routine, Whiteboard, Calendar, Life Hub, Plans) */}
      <View style={styles.quickToolsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickToolsScroll}
        >
          {/* Routine */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.toolChip,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={onOpenRoutine}
            accessibilityRole="button"
            accessibilityLabel="Open Daily Routine"
          >
            <View style={[styles.toolIconWrap, { backgroundColor: isDark ? '#372810' : '#fef3c7' }]}>
              <Bell size={15} color="#d97706" />
            </View>
            <Text style={[styles.toolChipText, { color: colors.textPrimary }]}>
              Routine
            </Text>
          </TouchableOpacity>

          {/* Whiteboard */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.toolChip,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={onOpenWhiteboard}
            accessibilityRole="button"
            accessibilityLabel="Open Whiteboard"
          >
            <View style={[styles.toolIconWrap, { backgroundColor: isDark ? '#371b2e' : '#fdf2f8' }]}>
              <Palette size={15} color="#ec4899" />
            </View>
            <Text style={[styles.toolChipText, { color: colors.textPrimary }]}>
              Whiteboard
            </Text>
          </TouchableOpacity>

          {/* Calendar */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.toolChip,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={onOpenCalendar}
            accessibilityRole="button"
            accessibilityLabel="Open Calendar"
          >
            <View style={[styles.toolIconWrap, { backgroundColor: isDark ? '#172554' : '#eff6ff' }]}>
              <CalendarDays size={15} color="#2563eb" />
            </View>
            <Text style={[styles.toolChipText, { color: colors.textPrimary }]}>
              Calendar
            </Text>
          </TouchableOpacity>

          {/* Life Hub */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.toolChip,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={onViewLifeHubPress}
            accessibilityRole="button"
            accessibilityLabel="Open Life Hub"
          >
            <View style={[styles.toolIconWrap, { backgroundColor: isDark ? '#3a1f10' : '#fff7ed' }]}>
              <Flame size={15} color="#ea580c" />
            </View>
            <Text style={[styles.toolChipText, { color: colors.textPrimary }]}>
              Habits & Hub
            </Text>
          </TouchableOpacity>

          {/* Plans */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.toolChip,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={onOpenPlans}
            accessibilityRole="button"
            accessibilityLabel="Open Plans"
          >
            <View style={[styles.toolIconWrap, { backgroundColor: isDark ? '#261a45' : '#f5f3ff' }]}>
              <Compass size={15} color="#8b5cf6" />
            </View>
            <Text style={[styles.toolChipText, { color: colors.textPrimary }]}>
              Plans
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* 3b. Compact Now / Up Next Routine Status Pill */}
      {(currentRoutine || nextRoutine) && (
        <TouchableOpacity
          activeOpacity={0.75}
          style={[
            styles.routineBanner,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={onOpenRoutine}
          accessibilityRole="button"
          accessibilityLabel="View daily routine schedule"
        >
          <View
            style={[
              styles.routineBadge,
              { backgroundColor: isDark ? '#372810' : '#fef3c7' },
            ]}
          >
            <Clock size={12} color="#d97706" />
            <Text style={styles.routineBadgeText}>
              {currentRoutine ? 'NOW' : 'UP NEXT'}
            </Text>
          </View>

          <View style={styles.routineBannerTextWrap}>
            <Text style={[styles.routineBannerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {currentRoutine
                ? `${currentRoutine.title} (${currentRoutine.timeRangeLabel})`
                : nextRoutine
                ? `${nextRoutine.title} · ${formatTime12Hour(nextRoutine.startHour, nextRoutine.startMinute)}`
                : ''}
            </Text>
            {currentRoutine && nextRoutine ? (
              <Text style={[styles.routineBannerNext, { color: colors.textSecondary }]} numberOfLines={1}>
                Up Next: {formatTime12Hour(nextRoutine.startHour, nextRoutine.startMinute)} · {nextRoutine.title}
              </Text>
            ) : null}
          </View>

          <ChevronRight size={16} color={colors.textTertiary} />
        </TouchableOpacity>
      )}

      {/* 4. Today's Finances (Spend & Monthly Budget) */}
      <TodayFinanceCard
        todaySpent={todaySpent}
        monthlySpent={monthlySpent}
        monthlyLimit={monthlyLimit}
        onAddExpensePress={onAddExpensePress}
        onViewFinancePress={onViewFinancePress}
      />

      {/* 5. Daily Habit Streaks */}
      {habits.length > 0 && (
        <HabitStreakCard
          habits={habits}
          onToggleHabitToday={onToggleHabitToday}
          onAddHabit={onViewLifeHubPress}
        />
      )}

      {/* 6. Today's Tasks */}
      <TodayTasks
        tasks={tasks}
        onToggleTask={onToggleTask}
        onViewAllPress={onViewTasksPress}
      />

      {/* 7. Ask Me Section */}
      <AskMeCard onOpenAssistant={onOpenAssistant} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 96,
    gap: SPACING.lg + 2,
  },
  quickToolsContainer: {
    marginHorizontal: -SPACING.xl,
  },
  quickToolsScroll: {
    paddingHorizontal: SPACING.xl,
    gap: 8,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    gap: 7,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  toolIconWrap: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  routineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm + 2,
  },
  routineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  routineBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#d97706',
    letterSpacing: 0.5,
  },
  routineBannerTextWrap: {
    flex: 1,
    gap: 1,
  },
  routineBannerTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  routineBannerNext: {
    fontSize: 11.5,
    fontWeight: '500',
  },
});
