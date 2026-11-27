import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Wallet, Plus, ArrowUpRight, AlertCircle, CheckCircle2 } from 'lucide-react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';

interface TodayFinanceCardProps {
  todaySpent: number;
  monthlySpent: number;
  monthlyLimit: number;
  onAddExpensePress: () => void;
  onViewFinancePress: () => void;
}

const COLOR_ERROR = '#ef4444';
const COLOR_WARNING = '#f59e0b';
const COLOR_SUCCESS = '#16a34a';

export const TodayFinanceCard: React.FC<TodayFinanceCardProps> = ({
  todaySpent,
  monthlySpent,
  monthlyLimit,
  onAddExpensePress,
  onViewFinancePress,
}) => {
  const { colors, isDark } = useTheme();

  const percentUsed = monthlyLimit > 0 ? (monthlySpent / monthlyLimit) * 100 : 0;
  const remainingBudget = monthlyLimit - monthlySpent;
  const isOverBudget = remainingBudget < 0;
  const isNearLimit = percentUsed >= 80 && !isOverBudget;

  const barColor = isOverBudget
    ? COLOR_ERROR
    : isNearLimit
    ? COLOR_WARNING
    : colors.textAccent;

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
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(37, 99, 235, 0.1)',
              },
            ]}
          >
            <Wallet size={18} color={colors.textAccent} />
          </View>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Today's Finances
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Daily spend & monthly budget
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.viewAllBtn, { backgroundColor: colors.cardSubtle }]}
          onPress={onViewFinancePress}
          accessibilityRole="button"
          accessibilityLabel="Open Finance Hub"
        >
          <Text style={[styles.viewAllText, { color: colors.textAccent }]}>
            Finance Hub
          </Text>
          <ArrowUpRight size={14} color={colors.textAccent} />
        </TouchableOpacity>
      </View>

      {/* Main Stats Grid */}
      <View
        style={[
          styles.statsGrid,
          { backgroundColor: colors.cardSubtle },
        ]}
      >
        <View style={styles.statBox}>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
            SPENT TODAY
          </Text>
          <Text style={[styles.statAmountPrimary, { color: colors.textPrimary }]}>
            {formatINR(todaySpent)}
          </Text>
        </View>

        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

        <View style={styles.statBox}>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
            THIS MONTH
          </Text>
          <Text style={[styles.statAmountSecondary, { color: colors.textPrimary }]}>
            {formatINR(monthlySpent)}
            <Text style={[styles.statLimitText, { color: colors.textTertiary }]}>
              {' '}/ {formatINR(monthlyLimit)}
            </Text>
          </Text>
        </View>
      </View>

      {/* Monthly Budget Progress Bar */}
      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressBarTrack,
            { backgroundColor: isDark ? '#1e293b' : '#f1f5f9' },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${Math.min(100, Math.max(3, percentUsed))}%`,
                backgroundColor: barColor,
              },
            ]}
          />
        </View>

        <View style={styles.progressFooter}>
          <View style={styles.statusPill}>
            {isOverBudget ? (
              <AlertCircle size={12} color={COLOR_ERROR} />
            ) : (
              <CheckCircle2 size={12} color={COLOR_SUCCESS} />
            )}
            <Text
              style={[
                styles.statusPillText,
                { color: isOverBudget ? COLOR_ERROR : COLOR_SUCCESS },
              ]}
            >
              {isOverBudget
                ? `Exceeded by ${formatINR(Math.abs(remainingBudget))}`
                : `${formatINR(remainingBudget)} remaining`}
            </Text>
          </View>

          <Text style={[styles.percentText, { color: colors.textTertiary }]}>
            {Math.round(percentUsed)}% used
          </Text>
        </View>
      </View>

      {/* Quick Action Button */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.logExpenseBtn, { backgroundColor: colors.textAccent }]}
        onPress={onAddExpensePress}
        accessibilityRole="button"
        accessibilityLabel="Log new expense"
      >
        <Plus size={16} color="#ffffff" strokeWidth={2.4} />
        <Text style={styles.logExpenseBtnText}>Log Expense (UPI / Cash / Card)</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    gap: 3,
  },
  statDivider: {
    width: 1,
    height: 32,
    marginHorizontal: SPACING.sm,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statAmountPrimary: {
    fontSize: 19,
    fontWeight: '800',
  },
  statAmountSecondary: {
    fontSize: 15,
    fontWeight: '700',
  },
  statLimitText: {
    fontSize: 12,
    fontWeight: '500',
  },
  progressContainer: {
    gap: 6,
  },
  progressBarTrack: {
    height: 7,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  percentText: {
    fontSize: 12,
    fontWeight: '600',
  },
  logExpenseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    gap: 6,
  },
  logExpenseBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#ffffff',
  },
});
