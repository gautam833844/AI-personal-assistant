import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { ArrowLeft, Flame, StickyNote, FileText, Bell, ChevronRight, Plus } from 'lucide-react-native';
import { HabitStreakCard } from '../components/HabitStreakCard';
import { QuickScratchpadCard } from '../components/QuickScratchpadCard';
import { AddHabitModal } from '../components/AddHabitModal';
import { Habit } from '../types/habit';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface LifeHubScreenProps {
  habits: Habit[];
  scratchpadText: string;
  onBack: () => void;
  onToggleHabitToday: (id: string) => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'completedDates' | 'currentStreak' | 'bestStreak'>) => void;
  onSaveScratchpad: (text: string) => void;
  onNavigateToNotes: () => void;
  onNavigateToReminders: () => void;
}

export const LifeHubScreen: React.FC<LifeHubScreenProps> = ({
  habits,
  scratchpadText,
  onBack,
  onToggleHabitToday,
  onAddHabit,
  onSaveScratchpad,
  onNavigateToNotes,
  onNavigateToReminders,
}) => {
  const [isAddHabitOpen, setIsAddHabitOpen] = useState(false);

  // Calculate total streak days
  const totalStreaks = habits.reduce((sum, h) => sum + h.currentStreak, 0);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Navigation Header */}
        <View style={styles.header}>
          <TouchableOpacity activeOpacity={0.7} style={styles.backBtn} onPress={onBack}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Life Hub</Text>
            <Text style={styles.headerSubtitle}>Habits, daily streaks & quick scratchpad</Text>
          </View>
        </View>

        {/* Highlight Stats Row */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Flame size={20} color="#ea580c" />
            <Text style={styles.statNumber}>{totalStreaks}</Text>
            <Text style={styles.statLabel}>Total Streak Days</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{habits.length}</Text>
            <Text style={styles.statLabel}>Active Habits</Text>
          </View>
        </View>

        {/* Daily Habits & Streaks */}
        <HabitStreakCard
          habits={habits}
          onToggleHabitToday={onToggleHabitToday}
          onAddHabit={() => setIsAddHabitOpen(true)}
        />

        {/* Quick Scratchpad */}
        <QuickScratchpadCard
          initialText={scratchpadText}
          onSaveScratchpad={onSaveScratchpad}
        />

        {/* Quick Jump Links to Notes & Reminders */}
        <View style={styles.sectionWrap}>
          <Text style={styles.sectionTitle}>MORE TOOLS</Text>
          <View style={styles.linksList}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.linkCard}
              onPress={onNavigateToNotes}
            >
              <View style={styles.linkLeft}>
                <View style={[styles.linkIconWrap, { backgroundColor: COLORS.accentSoft }]}>
                  <FileText size={18} color={COLORS.textAccent} />
                </View>
                <View>
                  <Text style={styles.linkTitle}>Notes</Text>
                  <Text style={styles.linkSub}>Personal notes & ideas</Text>
                </View>
              </View>
              <ChevronRight size={18} color={COLORS.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.linkCard}
              onPress={onNavigateToReminders}
            >
              <View style={styles.linkLeft}>
                <View style={[styles.linkIconWrap, { backgroundColor: '#fff7ed' }]}>
                  <Bell size={18} color="#ea580c" />
                </View>
                <View>
                  <Text style={styles.linkTitle}>Reminders</Text>
                  <Text style={styles.linkSub}>Scheduled notifications & alerts</Text>
                </View>
              </View>
              <ChevronRight size={18} color={COLORS.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Add Habit Modal */}
      <AddHabitModal
        visible={isAddHabitOpen}
        onClose={() => setIsAddHabitOpen(false)}
        onAddHabit={onAddHabit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 96,
    gap: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  backBtn: {
    padding: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statsCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  statDivider: {
    width: 1,
    height: 35,
    backgroundColor: COLORS.border,
  },
  sectionWrap: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  linksList: {
    gap: SPACING.sm,
  },
  linkCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  linkIconWrap: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  linkSub: {
    fontSize: 11.5,
    color: COLORS.textTertiary,
    marginTop: 1,
  },
});
