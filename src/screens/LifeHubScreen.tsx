import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { ArrowLeft, Flame, FileText, Bell, ChevronRight } from 'lucide-react-native';
import { HabitStreakCard } from '../components/HabitStreakCard';
import { QuickScratchpadCard } from '../components/QuickScratchpadCard';
import { AddHabitModal } from '../components/AddHabitModal';
import { Habit } from '../types/habit';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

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
  const { colors, isDark } = useTheme();
  const [isAddHabitOpen, setIsAddHabitOpen] = useState(false);

  const totalStreaks = habits.reduce((sum, h) => sum + h.currentStreak, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Navigation Header */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.backBtn,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={onBack}
          >
            <ArrowLeft size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              Life Hub
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              Habits, daily streaks & quick scratchpad
            </Text>
          </View>
        </View>

        {/* Highlight Stats Row */}
        <View
          style={[
            styles.statsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.statItem}>
            <Flame size={20} color="#ea580c" />
            <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
              {totalStreaks}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
              Total Streak Days
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
              {habits.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
              Active Habits
            </Text>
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
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            MORE TOOLS
          </Text>
          <View style={styles.linksList}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={[
                styles.linkCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={onNavigateToNotes}
            >
              <View style={styles.linkLeft}>
                <View
                  style={[styles.linkIconWrap, { backgroundColor: colors.accentSoft }]}
                >
                  <FileText size={18} color={colors.textAccent} />
                </View>
                <View>
                  <Text style={[styles.linkTitle, { color: colors.textPrimary }]}>
                    Notes
                  </Text>
                  <Text style={[styles.linkSub, { color: colors.textTertiary }]}>
                    Personal notes & ideas
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              style={[
                styles.linkCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={onNavigateToReminders}
            >
              <View style={styles.linkLeft}>
                <View
                  style={[
                    styles.linkIconWrap,
                    { backgroundColor: isDark ? '#3a1f10' : '#fff7ed' },
                  ]}
                >
                  <Bell size={18} color="#ea580c" />
                </View>
                <View>
                  <Text style={[styles.linkTitle, { color: colors.textPrimary }]}>
                    Reminders
                  </Text>
                  <Text style={[styles.linkSub, { color: colors.textTertiary }]}>
                    Scheduled notifications & alerts
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.textTertiary} />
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
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  statsCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md + 2,
    borderWidth: 1,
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
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 35,
  },
  sectionWrap: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  linksList: {
    gap: SPACING.sm,
  },
  linkCard: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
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
  },
  linkSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
});
