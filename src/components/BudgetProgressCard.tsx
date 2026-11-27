import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Wallet, AlertCircle, ArrowUpRight } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';

interface BudgetProgressCardProps {
  spent: number;
  monthlyBudget: number;
  onEditBudget?: () => void;
}

export const BudgetProgressCard: React.FC<BudgetProgressCardProps> = ({
  spent,
  monthlyBudget,
  onEditBudget,
}) => {
  const percent = monthlyBudget > 0 ? Math.min(Math.round((spent / monthlyBudget) * 100), 100) : 0;
  const remaining = monthlyBudget - spent;
  const isOverBudget = remaining < 0;

  // Determine indicator color
  let progressColor = COLORS.textSuccess;
  if (percent > 90 || isOverBudget) {
    progressColor = '#e11d48';
  } else if (percent > 70) {
    progressColor = '#ea580c';
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <View style={styles.iconContainer}>
            <Wallet size={18} color={COLORS.textAccent} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Monthly Budget</Text>
            <Text style={styles.cardSubtitle}>
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
          </View>
        </View>

        {onEditBudget && (
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.editButton}
            onPress={onEditBudget}
          >
            <Text style={styles.editText}>Set Limit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main Numbers */}
      <View style={styles.amountRow}>
        <View>
          <Text style={styles.amountLabel}>Spent so far</Text>
          <Text style={styles.spentAmount}>{formatINR(spent)}</Text>
        </View>
        <View style={styles.rightAmountCol}>
          <Text style={styles.amountLabel}>Total Budget</Text>
          <Text style={styles.budgetAmount}>{formatINR(monthlyBudget)}</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressBar,
            { width: `${Math.min(percent, 100)}%`, backgroundColor: progressColor },
          ]}
        />
      </View>

      {/* Status Footer */}
      <View style={styles.footerRow}>
        <Text style={styles.percentText}>{percent}% utilized</Text>
        <View
          style={[
            styles.remainingBadge,
            isOverBudget ? styles.remainingBadgeOver : styles.remainingBadgeOk,
          ]}
        >
          {isOverBudget ? (
            <AlertCircle size={13} color="#e11d48" style={{ marginRight: 4 }} />
          ) : (
            <ArrowUpRight size={13} color="#16a34a" style={{ marginRight: 4 }} />
          )}
          <Text
            style={[
              styles.remainingText,
              isOverBudget ? styles.remainingTextOver : styles.remainingTextOk,
            ]}
          >
            {isOverBudget
              ? `${formatINR(Math.abs(remaining))} over limit`
              : `${formatINR(remaining)} remaining`}
          </Text>
        </View>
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
    gap: SPACING.sm,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  editButton: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.cardSubtle,
  },
  editText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 2,
  },
  rightAmountCol: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  spentAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  budgetAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.cardSubtle,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  remainingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  remainingBadgeOk: {
    backgroundColor: COLORS.successSoft,
  },
  remainingBadgeOver: {
    backgroundColor: '#ffe4e6',
  },
  remainingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  remainingTextOk: {
    color: COLORS.textSuccess,
  },
  remainingTextOver: {
    color: '#e11d48',
  },
});
