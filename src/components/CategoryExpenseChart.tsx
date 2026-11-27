import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Expense, normalizeCategory } from '../types/expense';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';
import { CATEGORY_THEME } from './AddExpenseModal';

interface CategoryExpenseChartProps {
  expenses: Expense[];
  selectedCategory?: string | null;
  onSelectCategory?: (category: string | null) => void;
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

export const CategoryExpenseChart: React.FC<CategoryExpenseChartProps> = ({
  expenses,
  selectedCategory = null,
  onSelectCategory,
}) => {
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
            No expenses logged for this period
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
        <View>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Category Breakdown
          </Text>
          {onSelectCategory && (
            <Text style={[styles.tapHint, { color: colors.textTertiary }]}>
              Tap a category to filter list
            </Text>
          )}
        </View>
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
      <View style={[styles.svgContainer, { backgroundColor: colors.cardSubtle }]}>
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
                  opacity={
                    selectedCategory && selectedCategory !== item.category ? 0.35 : 1
                  }
                  rx={
                    index === 0 && sortedCategories.length === 1
                      ? 6
                      : index === 0
                      ? 6
                      : index === sortedCategories.length - 1
                      ? 6
                      : 0
                  }
                />
              );
            });
          })()}
        </Svg>
      </View>

      {/* Category List Details */}
      <View style={styles.categoryList}>
        {sortedCategories.map((item) => {
          const isSelected = selectedCategory === item.category;
          return (
            <TouchableOpacity
              key={item.category}
              activeOpacity={onSelectCategory ? 0.7 : 1}
              disabled={!onSelectCategory}
              onPress={() =>
                onSelectCategory?.(isSelected ? null : item.category)
              }
              style={[
                styles.categoryRow,
                isSelected && {
                  backgroundColor: isDark
                    ? `${item.color}22`
                    : `${item.color}14`,
                  borderColor: item.color,
                  borderWidth: 1,
                },
              ]}
            >
              <View style={styles.categoryInfo}>
                <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                <Text style={styles.categoryIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.categoryName,
                    {
                      color: isSelected ? item.color : colors.textPrimary,
                      fontWeight: isSelected ? '700' : '600',
                    },
                  ]}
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
            </TouchableOpacity>
          );
        })}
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
  tapHint: {
    fontSize: 11,
    marginTop: 1,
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
    gap: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: 'transparent',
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
