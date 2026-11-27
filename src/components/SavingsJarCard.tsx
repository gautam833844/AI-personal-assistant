import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PiggyBank, Plus, Minus, Target, Calendar } from 'lucide-react-native';
import { SavingsJar } from '../types/savings';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';

interface SavingsJarCardProps {
  jar: SavingsJar;
  onDeposit: (jar: SavingsJar) => void;
  onWithdraw: (jar: SavingsJar) => void;
}

export const SavingsJarCard: React.FC<SavingsJarCardProps> = ({
  jar,
  onDeposit,
  onWithdraw,
}) => {
  const percent =
    jar.targetAmount > 0
      ? Math.min(Math.round((jar.currentAmount / jar.targetAmount) * 100), 100)
      : 0;

  const jarColor = jar.color || '#16a34a';

  return (
    <View style={styles.card}>
      {/* Top Row: Icon, Name, Target */}
      <View style={styles.topRow}>
        <View style={styles.leftInfo}>
          <View style={[styles.iconWrap, { backgroundColor: `${jarColor}15` }]}>
            <PiggyBank size={20} color={jarColor} />
          </View>
          <View>
            <Text style={styles.jarName}>{jar.name}</Text>
            {jar.targetDate ? (
              <View style={styles.targetDateRow}>
                <Calendar size={11} color={COLORS.textTertiary} />
                <Text style={styles.targetDateText}>Target: {jar.targetDate}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.percentBadge}>
          <Text style={[styles.percentText, { color: jarColor }]}>{percent}%</Text>
        </View>
      </View>

      {/* Amount Progress Row */}
      <View style={styles.amountsRow}>
        <View>
          <Text style={styles.amountLabel}>Saved</Text>
          <Text style={[styles.currentAmount, { color: jarColor }]}>
            {formatINR(jar.currentAmount)}
          </Text>
        </View>
        <View style={styles.rightTarget}>
          <Text style={styles.amountLabel}>Goal</Text>
          <Text style={styles.targetAmount}>{formatINR(jar.targetAmount)}</Text>
        </View>
      </View>

      {/* Progress Track */}
      <View style={styles.track}>
        <View
          style={[
            styles.bar,
            { width: `${Math.min(percent, 100)}%`, backgroundColor: jarColor },
          ]}
        />
      </View>

      {/* Action Buttons: Add / Withdraw */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.actionBtnWithdraw}
          onPress={() => onWithdraw(jar)}
        >
          <Minus size={14} color={COLORS.textSecondary} style={{ marginRight: 4 }} />
          <Text style={styles.withdrawText}>Withdraw</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.actionBtnDeposit, { backgroundColor: jarColor }]}
          onPress={() => onDeposit(jar)}
        >
          <Plus size={14} color="#ffffff" style={{ marginRight: 4 }} />
          <Text style={styles.depositText}>Add Money</Text>
        </TouchableOpacity>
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  jarName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  targetDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  targetDateText: {
    fontSize: 11,
    color: COLORS.textTertiary,
    fontWeight: '500',
  },
  percentBadge: {
    backgroundColor: COLORS.cardSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  percentText: {
    fontSize: 12,
    fontWeight: '800',
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  rightTarget: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
  },
  currentAmount: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  targetAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  track: {
    height: 8,
    backgroundColor: COLORS.cardSubtle,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingTop: 2,
  },
  actionBtnWithdraw: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    backgroundColor: COLORS.cardSubtle,
    borderRadius: RADIUS.md,
  },
  withdrawText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  actionBtnDeposit: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.md,
  },
  depositText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
});
