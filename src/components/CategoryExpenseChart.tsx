import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Expense, ExpenseCategory, normalizeCategory } from '../types/expense';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';
import { CATEGORY_THEME } from './AddExpenseModal';

interface CategoryExpenseChartProps {
  expenses: Expense[];
}

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#f97316',
  Enjoyment: '#ec4899',
  Travel: '#06b6d4',
  Bills: '#8b5cf6',
  Shopping: '#3b82f6',
  Health: '#10b981',
  Study: '#6366f1',
  Other: '#64748b',
  // Legacy mappings
  'Food & Dining': '#f97316',
  'Groceries': '#f97316',
  'Transport': '#06b6d4',
  'Bills & Utilities': '#8b5cf6',
  'Entertainment': '#ec4899',
  'Education': '#6366f1',
};

export const CategoryExpenseChart: React.FC<CategoryExpenseChartProps> = ({ expenses }) => {
  const { colors, isDark } = useTheme();

  // Aggregate expenses by normalized canonical category
  const categoryTotals: Record<string, number> = {};
  let totalSpent = 0;

  expenses.forEach((exp) => {
    const cat = normalizeCategory(exp.category);
    categoryTotals[cat] = (categoryTotals[cat] || 0) + exp.amount;
    totalSpent += exp.amount;
  });

  const sortedCategories = Object.keys(categoryTotals)
    .map((cat) => {
      const themeInfo = CATEGORY_THEME[cat] || CATEGORY_THEME.Other;
      const amount = categoryTotals[cat] || 0;
      const percent = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
      return {
        category: cat,
        amount,
        percent,
        color: themeInfo.color,
        icon: themeInfo.icon,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  if (sortedCategories.length === 0 || totalSpent === 0) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
          Category Breakdown
        </Text>
        <View style={styles.emptyWrap}>
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
            No expenses logged yet this month
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
          Category Breakdown
        </Text>
        <Text
          style={[
            styles.totalBadge,
            {
              backgroundColor: colors.cardSubtle,
              color: colors.textSecondary,
            },
          ]}
        >
          Total: {formatINR(totalSpent)}
        </Text>
      </View>

      {/* Stacked Proportional Bar via SVG */}
      <View
        style={[
          styles.svgContainer,
          { backgroundColor: colors.cardSubtle },
        ]}
      >
        <Svg width="100%" height={12}>
          {(() => {
            let accumulatedPercent = 0;
            return sortedCategories.map((item, index) => {
              const startX = `${accumulatedPercent}%`;
              const width = `${item.percent}%`;
              accumulatedPercent += item.percent;
              return (
                <Rect
                  key={item.category}
                  x={startX}
                  y="0"
                  width={width}
                  height="12"
                  fill={item.color}
                  rx={index === 0 && sortedCategories.length === 1 ? 6 : index === 0 ? 6 : index === sortedCategories.length - 1 ? 6 : 0}
                />
              );
            });
          })()}
        </Svg>
      </View>

      {/* Category List Details */}
      <View style={styles.categoryList}>
        {sortedCategories.map((item) => (
          <View key={item.category} style={styles.categoryRow}>
            <View style={styles.categoryInfo}>
              <View style={[styles.colorDot, { backgroundColor: item.color }]} />
              <Text style={styles.categoryIcon}>{item.icon}</Text>
              <Text
                style={[styles.categoryName, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {item.category}
              </Text>
            </View>
            <View style={styles.amountWrap}>
              <Text style={[styles.categoryAmount, { color: colors.textPrimary }]}>
                {formatINR(item.amount)}
              </Text>
              <Text style={[styles.categoryPercent, { color: colors.textTertiary }]}>
                {item.percent}%
              </Text>
            </View>
          </View>
        ))}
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  totalBadge: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  svgContainer: {
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },
  categoryList: {
    gap: SPACING.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  colorDot: {
    width: 9,
    height: 9,
    borderRadius: RADIUS.full,
  },
  categoryIcon: {
    fontSize: 12,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  amountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryAmount: {
    fontSize: 13,
    fontWeight: '700',
  },
  categoryPercent: {
    fontSize: 11,
    fontWeight: '600',
    width: 32,
    textAlign: 'right',
  },
  emptyWrap: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
  },
});
