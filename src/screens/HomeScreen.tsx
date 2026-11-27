import React from 'react';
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
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import {
  Palette,
  CalendarDays,
  Flame,
  Compass,
  ArrowRight,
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
  onOpenWhiteboard = () => {},
  onOpenCalendar = () => {},
  onOpenPlans = () => {},
  onViewTasksPress = () => {},
}) => {
  const { colors, isDark } = useTheme();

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

      {/* 3. Quick Tools Row (Whiteboard, Calendar, Life Hub, Plans) */}
      <View style={styles.quickToolsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickToolsScroll}
        >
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
});
