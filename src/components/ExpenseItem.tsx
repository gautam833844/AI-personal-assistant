import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  Utensils,
  ShoppingBag,
  Car,
  Tag,
  Zap,
  Film,
  HeartPulse,
  BookOpen,
  MoreHorizontal,
  Trash2,
  Repeat,
} from 'lucide-react-native';
import { Expense, PaymentMethod, normalizeCategory } from '../types/expense';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';
import { CATEGORY_THEME } from './AddExpenseModal';

interface ExpenseItemProps {
  expense: Expense;
  onDelete?: (id: string) => void;
}

const getCategoryIcon = (normalizedCat: string) => {
  switch (normalizedCat) {
    case 'Food':
      return Utensils;
    case 'Enjoyment':
      return Film;
    case 'Travel':
      return Car;
    case 'Bills':
      return Zap;
    case 'Shopping':
      return ShoppingBag;
    case 'Health':
      return HeartPulse;
    case 'Study':
      return BookOpen;
    case 'Other':
    default:
      return Tag;
  }
};

const getPaymentMethodBadge = (method: PaymentMethod) => {
  switch (method) {
    case 'UPI':
      return { label: 'UPI', color: '#2563eb', bg: '#eff6ff' };
    case 'Cash':
      return { label: 'Cash', color: '#16a34a', bg: '#f0fdf4' };
    case 'Card':
      return { label: 'Card', color: '#9333ea', bg: '#faf5ff' };
    case 'NetBanking':
    default:
      return { label: 'NetBanking', color: '#ea580c', bg: '#fff7ed' };
  }
};

export const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, onDelete }) => {
  const { colors, isDark } = useTheme();
  const canonicalCategory = normalizeCategory(expense.category);
  const themeInfo = CATEGORY_THEME[canonicalCategory] || CATEGORY_THEME.Other;
  const IconComponent = getCategoryIcon(canonicalCategory);
  const paymentBadge = getPaymentMethodBadge(expense.paymentMethod);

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
      {/* Category Icon */}
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: isDark ? `${themeInfo.color}25` : themeInfo.bg,
          },
        ]}
      >
        <IconComponent size={18} color={themeInfo.color} strokeWidth={2.4} />
      </View>

      {/* Details */}
      <View style={styles.contentWrap}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {expense.title}
          </Text>
          <Text style={[styles.amount, { color: colors.textPrimary }]}>
            {formatINR(expense.amount)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          {/* Bold Category Badge */}
          <View style={styles.badgesRow}>
            <View
              style={[
                styles.categoryBadge,
                {
                  backgroundColor: isDark ? `${themeInfo.color}20` : themeInfo.bg,
                  borderColor: isDark ? `${themeInfo.color}40` : `${themeInfo.color}30`,
                },
              ]}
            >
              <Text style={[styles.categoryBadgeText, { color: themeInfo.color }]}>
                {canonicalCategory}
              </Text>
            </View>

            <View
              style={[
                styles.methodBadge,
                {
                  backgroundColor: isDark ? colors.cardSubtle : paymentBadge.bg,
                },
              ]}
            >
              <Text style={[styles.methodText, { color: paymentBadge.color }]}>
                {paymentBadge.label}
              </Text>
            </View>

            {expense.isRecurring && (
              <View
                style={[
                  styles.recurringBadge,
                  { backgroundColor: colors.cardSubtle },
                ]}
              >
                <Repeat size={10} color={colors.textSecondary} style={{ marginRight: 2 }} />
                <Text style={[styles.recurringText, { color: colors.textSecondary }]}>
                  Bill
                </Text>
              </View>
            )}
          </View>

          <View style={styles.dateDeleteRow}>
            <Text style={[styles.dateText, { color: colors.textTertiary }]}>
              {expense.date}
            </Text>

            {onDelete && (
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.deleteButton}
                onPress={() => onDelete(expense.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Delete expense"
              >
                <Trash2 size={13} color={colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrap: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
    flex: 1,
    marginRight: SPACING.sm,
  },
  amount: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  categoryBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  methodBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  methodText: {
    fontSize: 10,
    fontWeight: '700',
  },
  recurringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  recurringText: {
    fontSize: 10,
    fontWeight: '600',
  },
  dateDeleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 2,
  },
});
