import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Calendar, CheckCircle2, ChevronRight } from 'lucide-react-native';
import { Plan } from '../types/plan';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface PlanCardProps {
  plan: Plan;
  onPress: () => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, onPress }) => {
  const { colors, isDark } = useTheme();
  const totalTasks = plan.tasks.length;
  const completedTasks = plan.tasks.filter((t) => t.completed).length;
  const calculatedProgress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const isDone = plan.completed || (totalTasks > 0 && completedTasks === totalTasks);

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isDone ? colors.successBorder : colors.border,
        },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View plan ${plan.name}`}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Text
            style={[
              styles.title,
              { color: isDone ? colors.textSecondary : colors.textPrimary },
            ]}
          >
            {plan.name}
          </Text>
          {isDone ? (
            <View
              style={[
                styles.completedBadge,
                {
                  backgroundColor: isDark ? 'rgba(52, 211, 153, 0.15)' : colors.successSoft,
                  borderColor: colors.successBorder,
                },
              ]}
            >
              <CheckCircle2 size={12} color={colors.textSuccess} />
              <Text style={[styles.completedBadgeText, { color: colors.textSuccess }]}>
                Completed
              </Text>
            </View>
          ) : null}
        </View>
        <ChevronRight size={18} color={colors.textTertiary} />
      </View>

      {/* Meta Row: Target Date & Task Count */}
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Calendar size={13} color={colors.textSecondary} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            Target: {plan.targetDate}
          </Text>
        </View>
        <Text style={[styles.taskCountText, { color: colors.textSecondary }]}>
          {completedTasks}/{totalTasks} tasks
        </Text>
      </View>

      {/* Progress Bar & Percentage */}
      <View style={styles.progressSection}>
        <View style={[styles.progressBarTrack, { backgroundColor: colors.cardSubtle }]}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${calculatedProgress}%`,
                backgroundColor: isDone ? colors.textSuccess : colors.textAccent,
              },
            ]}
          />
        </View>
        <Text
          style={[
            styles.progressPercentage,
            { color: isDone ? colors.textSuccess : colors.textAccent },
          ]}
        >
          {calculatedProgress}%
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  completedBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  taskCountText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarTrack: {
    flex: 1,
    height: 8,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  progressPercentage: {
    fontSize: 13,
    fontWeight: '700',
    width: 38,
    textAlign: 'right',
  },
});
