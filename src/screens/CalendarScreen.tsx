import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckSquare,
  Wallet,
  Calendar as CalendarIcon,
  Check,
} from 'lucide-react-native';
import { Task } from '../types/task';
import { Expense } from '../types/expense';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';
import { AddTaskModal } from '../components/AddTaskModal';
import { AddExpenseModal } from '../components/AddExpenseModal';
import { normalizeCategory } from '../types/expense';
import { CATEGORY_THEME } from '../components/AddExpenseModal';
import { getLocalDateString } from '../utils/dateUtils';

interface CalendarScreenProps {
  tasks: Task[];
  expenses: Expense[];
  onBack: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onToggleTask: (id: string) => void;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  tasks,
  expenses,
  onBack,
  onAddTask,
  onAddExpense,
  onToggleTask,
}) => {
  const { colors, isDark } = useTheme();

  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => getLocalDateString(today), [today]);

  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-11
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  // Modals for adding task / expense on selected date
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);

  // Calendar calculations
  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate();
  }, [currentYear, currentMonth]);

  const firstDayOfWeek = useMemo(() => {
    return new Date(currentYear, currentMonth, 1).getDay();
  }, [currentYear, currentMonth]);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const jumpToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDateStr(todayStr);
  };

  // Group tasks by date
  // A task is assigned to a date if dueDate matches, or if dateCategory === 'today' (matches todayStr)
  const tasksForSelectedDate = useMemo(() => {
    return tasks.filter((t) => {
      if (t.dueDate) return t.dueDate === selectedDateStr;
      if (t.dateCategory === 'today') return selectedDateStr === todayStr;
      return false;
    });
  }, [tasks, selectedDateStr, todayStr]);

  // Group expenses by date
  const expensesForSelectedDate = useMemo(() => {
    return expenses.filter((e) => e.date === selectedDateStr);
  }, [expenses, selectedDateStr]);

  // Calculate day dots for all days in month
  const dateDotsMap = useMemo(() => {
    const map: Record<string, { hasTask: boolean; hasExpense: boolean; hasBill: boolean }> = {};

    tasks.forEach((t) => {
      const dateKey = t.dueDate || (t.dateCategory === 'today' ? todayStr : '');
      if (dateKey) {
        if (!map[dateKey]) map[dateKey] = { hasTask: false, hasExpense: false, hasBill: false };
        map[dateKey].hasTask = true;
        if (t.amount && t.amount > 0) map[dateKey].hasBill = true;
      }
    });

    expenses.forEach((e) => {
      const dateKey = e.date;
      if (dateKey) {
        if (!map[dateKey]) map[dateKey] = { hasTask: false, hasExpense: false, hasBill: false };
        map[dateKey].hasExpense = true;
        if (e.isRecurring) map[dateKey].hasBill = true;
      }
    });

    return map;
  }, [tasks, expenses, todayStr]);

  // Formatted date label for detail section
  const selectedDateLabel = useMemo(() => {
    const parts = selectedDateStr.split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    return selectedDateStr;
  }, [selectedDateStr]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.backBtn, { backgroundColor: colors.cardSubtle }]}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.titleWrap}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              Calendar
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              Monthly view of tasks, bills & expenses
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.todayJumpBtn, { backgroundColor: colors.cardSubtle }]}
            onPress={jumpToToday}
          >
            <Text style={[styles.todayJumpText, { color: colors.textAccent }]}>
              Today
            </Text>
          </TouchableOpacity>
        </View>

        {/* Month Navigation */}
        <View
          style={[
            styles.calendarCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.monthNavRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={[styles.navArrowBtn, { backgroundColor: colors.cardSubtle }]}
              onPress={prevMonth}
            >
              <ChevronLeft size={18} color={colors.textPrimary} />
            </TouchableOpacity>

            <Text style={[styles.monthTitle, { color: colors.textPrimary }]}>
              {MONTH_NAMES[currentMonth]} {currentYear}
            </Text>

            <TouchableOpacity
              activeOpacity={0.7}
              style={[styles.navArrowBtn, { backgroundColor: colors.cardSubtle }]}
              onPress={nextMonth}
            >
              <ChevronRight size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Days of Week Header */}
          <View style={styles.weekHeaderRow}>
            {DAYS_OF_WEEK.map((day) => (
              <Text
                key={day}
                style={[styles.weekDayText, { color: colors.textTertiary }]}
              >
                {day}
              </Text>
            ))}
          </View>

          {/* Monthly Days Grid */}
          <View style={styles.daysGrid}>
            {/* Empty padding slots for days before the 1st */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <View key={`pad_${i}`} style={styles.dayCellEmpty} />
            ))}

            {/* Actual Days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const monthPadded = String(currentMonth + 1).padStart(2, '0');
              const dayPadded = String(dayNum).padStart(2, '0');
              const dateStr = `${currentYear}-${monthPadded}-${dayPadded}`;

              const isSelected = dateStr === selectedDateStr;
              const isTodayDate = dateStr === todayStr;
              const dots = dateDotsMap[dateStr];

              return (
                <TouchableOpacity
                  key={dateStr}
                  activeOpacity={0.7}
                  style={[
                    styles.dayCell,
                    isSelected && [
                      styles.dayCellSelected,
                      { backgroundColor: colors.textAccent },
                    ],
                    isTodayDate &&
                      !isSelected && [
                        styles.dayCellToday,
                        { borderColor: colors.textAccent },
                      ],
                  ]}
                  onPress={() => setSelectedDateStr(dateStr)}
                >
                  <Text
                    style={[
                      styles.dayNumText,
                      { color: colors.textPrimary },
                      isSelected && styles.dayNumTextSelected,
                      isTodayDate &&
                        !isSelected && {
                          color: colors.textAccent,
                          fontWeight: '800',
                        },
                    ]}
                  >
                    {dayNum}
                  </Text>

                  {/* Activity Indicator Dots */}
                  <View style={styles.dotsRow}>
                    {dots?.hasTask && (
                      <View
                        style={[
                          styles.dot,
                          {
                            backgroundColor: isSelected ? '#ffffff' : '#3b82f6',
                          },
                        ]}
                      />
                    )}
                    {dots?.hasExpense && (
                      <View
                        style={[
                          styles.dot,
                          {
                            backgroundColor: isSelected ? '#ffffff' : '#10b981',
                          },
                        ]}
                      />
                    )}
                    {dots?.hasBill && (
                      <View
                        style={[
                          styles.dot,
                          {
                            backgroundColor: isSelected ? '#ffffff' : '#f59e0b',
                          },
                        ]}
                      />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Dots Legend */}
          <View style={[styles.legendRow, { borderTopColor: colors.borderSubtle }]}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#3b82f6' }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                Tasks
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#10b981' }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                Expenses
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#f59e0b' }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                Bills
              </Text>
            </View>
          </View>
        </View>

        {/* Selected Day Details Section */}
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <View>
              <Text style={[styles.detailsDateTitle, { color: colors.textPrimary }]}>
                {selectedDateLabel}
              </Text>
              <Text style={[styles.detailsDateSub, { color: colors.textSecondary }]}>
                {tasksForSelectedDate.length} tasks · {expensesForSelectedDate.length} expenses
              </Text>
            </View>

            {/* Quick Add Pills */}
            <View style={styles.quickAddGroup}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.quickAddPill,
                  { backgroundColor: colors.cardSubtle, borderColor: colors.border },
                ]}
                onPress={() => setIsAddTaskOpen(true)}
              >
                <Plus size={13} color={colors.textAccent} />
                <Text style={[styles.quickAddText, { color: colors.textAccent }]}>
                  Task
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.quickAddPill,
                  { backgroundColor: colors.cardSubtle, borderColor: colors.border },
                ]}
                onPress={() => setIsAddExpenseOpen(true)}
              >
                <Plus size={13} color="#10b981" />
                <Text style={[styles.quickAddText, { color: '#10b981' }]}>
                  Expense
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Tasks on Selected Date */}
          {tasksForSelectedDate.length > 0 && (
            <View style={styles.sectionWrap}>
              <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
                TASKS
              </Text>
              <View style={styles.itemsList}>
                {tasksForSelectedDate.map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    activeOpacity={0.7}
                    style={[
                      styles.taskCard,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                    onPress={() => onToggleTask(t.id)}
                  >
                    <View
                      style={[
                        styles.taskCheckbox,
                        { borderColor: colors.border },
                        t.completed && {
                          backgroundColor: colors.textAccent,
                          borderColor: colors.textAccent,
                        },
                      ]}
                    >
                      {t.completed && <Check size={12} color="#ffffff" strokeWidth={3} />}
                    </View>

                    <View style={styles.taskContent}>
                      <Text
                        style={[
                          styles.taskTitle,
                          { color: colors.textPrimary },
                          t.completed && styles.taskTitleCompleted,
                        ]}
                        numberOfLines={1}
                      >
                        {t.title}
                      </Text>
                      {t.amount && (
                        <Text style={styles.taskAmountText}>
                          {formatINR(t.amount)}
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Expenses on Selected Date */}
          {expensesForSelectedDate.length > 0 && (
            <View style={styles.sectionWrap}>
              <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
                EXPENSES
              </Text>
              <View style={styles.itemsList}>
                {expensesForSelectedDate.map((e) => {
                  const cat = normalizeCategory(e.category);
                  const themeInfo = CATEGORY_THEME[cat] || CATEGORY_THEME.Other;
                  return (
                    <View
                      key={e.id}
                      style={[
                        styles.expenseCard,
                        { backgroundColor: colors.card, borderColor: colors.border },
                      ]}
                    >
                      <View style={styles.expenseLeft}>
                        <Text style={styles.expenseCatIcon}>{themeInfo.icon}</Text>
                        <View>
                          <Text
                            style={[styles.expenseTitle, { color: colors.textPrimary }]}
                            numberOfLines={1}
                          >
                            {e.title}
                          </Text>
                          <Text style={[styles.expenseSub, { color: colors.textTertiary }]}>
                            {cat} · {e.paymentMethod}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.expenseAmount, { color: colors.textPrimary }]}>
                        {formatINR(e.amount)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {tasksForSelectedDate.length === 0 && expensesForSelectedDate.length === 0 && (
            <View
              style={[
                styles.emptyDayBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <CalendarIcon size={24} color={colors.textTertiary} />
              <Text style={[styles.emptyDayText, { color: colors.textTertiary }]}>
                No tasks or expenses scheduled for this day
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add Task Modal */}
      <AddTaskModal
        visible={isAddTaskOpen}
        onClose={() => setIsAddTaskOpen(false)}
        fixedDateLabel={selectedDateStr === todayStr ? 'Today' : selectedDateLabel}
        onAddTask={(data) => {
          onAddTask({
            ...data,
            dateCategory: selectedDateStr === todayStr ? 'today' : 'upcoming',
            dueDate: selectedDateStr,
            dateLabel: selectedDateStr === todayStr ? 'Today' : selectedDateLabel,
          });
          setIsAddTaskOpen(false);
        }}
      />

      {/* Add Expense Modal */}
      <AddExpenseModal
        visible={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onAddExpense={(data) => {
          onAddExpense({
            ...data,
            date: selectedDateStr,
          });
          setIsAddExpenseOpen(false);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 110,
    gap: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    gap: SPACING.md,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  todayJumpBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  todayJumpText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  calendarCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    gap: SPACING.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  monthNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navArrowBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  weekHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 2,
  },
  weekDayText: {
    width: 38,
    textAlign: 'center',
    fontSize: 11.5,
    fontWeight: '600',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCellEmpty: {
    width: '14.28%',
    height: 44,
  },
  dayCell: {
    width: '14.28%',
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    paddingVertical: 2,
  },
  dayCellSelected: {
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  dayCellToday: {
    borderWidth: 1.5,
  },
  dayNumText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dayNumTextSelected: {
    color: '#ffffff',
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 2.5,
    marginTop: 2,
    height: 5,
    alignItems: 'center',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: RADIUS.full,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '500',
  },
  detailsCard: {
    gap: SPACING.md,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailsDateTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  detailsDateSub: {
    fontSize: 12,
    marginTop: 1,
  },
  quickAddGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  quickAddPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    gap: 3,
  },
  quickAddText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  sectionWrap: {
    gap: 6,
  },
  subSectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  itemsList: {
    gap: 8,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: SPACING.md,
  },
  taskCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    flex: 1,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  taskAmountText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f59e0b',
  },
  expenseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    flex: 1,
  },
  expenseCatIcon: {
    fontSize: 16,
  },
  expenseTitle: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  expenseSub: {
    fontSize: 11,
  },
  expenseAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  emptyDayBox: {
    padding: SPACING.xl,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  emptyDayText: {
    fontSize: 13,
  },
});
