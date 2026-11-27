import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PiggyBank, Plus, Minus, Calendar } from 'lucide-react-native';
import { SavingsJar } from '../types/savings';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';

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
  const { colors, isDark } = useTheme();
  const percent =
    jar.targetAmount > 0
      ? Math.min(Math.round((jar.currentAmount / jar.targetAmount) * 100), 100)
      : 0;

  const jarColor = jar.color || '#16a34a';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {/* Top Row: Icon, Name, Target */}
      <View style={styles.topRow}>
        <View style={styles.leftInfo}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: isDark ? `${jarColor}25` : `${jarColor}15` },
            ]}
          >
            <PiggyBank size={20} color={jarColor} />
          </View>
          <View>
            <Text style={[styles.jarName, { color: colors.textPrimary }]}>
              {jar.name}
            </Text>
            {jar.targetDate ? (
              <View style={styles.targetDateRow}>
                <Calendar size={11} color={colors.textTertiary} />
                <Text style={[styles.targetDateText, { color: colors.textTertiary }]}>
                  Target: {jar.targetDate}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={[styles.percentBadge, { backgroundColor: colors.cardSubtle }]}>
          <Text style={[styles.percentText, { color: jarColor }]}>{percent}%</Text>
        </View>
      </View>

      {/* Amount Progress Row */}
      <View style={styles.amountsRow}>
        <View>
          <Text style={[styles.amountLabel, { color: colors.textTertiary }]}>
            Saved
          </Text>
          <Text style={[styles.currentAmount, { color: jarColor }]}>
            {formatINR(jar.currentAmount)}
          </Text>
        </View>
        <View style={styles.rightTarget}>
          <Text style={[styles.amountLabel, { color: colors.textTertiary }]}>
            Goal
          </Text>
          <Text style={[styles.targetAmount, { color: colors.textSecondary }]}>
            {formatINR(jar.targetAmount)}
          </Text>
        </View>
      </View>

      {/* Progress Track */}
      <View style={[styles.track, { backgroundColor: colors.cardSubtle }]}>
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
          style={[styles.actionBtnWithdraw, { backgroundColor: colors.cardSubtle }]}
          onPress={() => onWithdraw(jar)}
        >
          <Minus size={14} color={colors.textSecondary} style={{ marginRight: 4 }} />
          <Text style={[styles.withdrawText, { color: colors.textSecondary }]}>
            Withdraw
          </Text>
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
  },
  targetDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  targetDateText: {
    fontSize: 11,
    fontWeight: '500',
  },
  percentBadge: {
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
    marginTop: 2,
  },
  track: {
    height: 8,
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
    borderRadius: RADIUS.md,
  },
  withdrawText: {
    fontSize: 12,
    fontWeight: '700',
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
