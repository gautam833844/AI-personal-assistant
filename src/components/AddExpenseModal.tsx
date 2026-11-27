import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X, Check, IndianRupee } from 'lucide-react-native';
import { Expense, ExpenseCategory, PaymentMethod, CANONICAL_CATEGORIES } from '../types/expense';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface AddExpenseModalProps {
  visible: boolean;
  onClose: () => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

export const CATEGORY_THEME: Record<
  string,
  { color: string; bg: string; icon: string }
> = {
  Food: { color: '#f97316', bg: '#fff7ed', icon: '🍽️' },
  Enjoyment: { color: '#ec4899', bg: '#fdf2f8', icon: '🎉' },
  Travel: { color: '#06b6d4', bg: '#ecfeff', icon: '🚗' },
  Bills: { color: '#8b5cf6', bg: '#f5f3ff', icon: '⚡' },
  Shopping: { color: '#3b82f6', bg: '#eff6ff', icon: '🛍️' },
  Health: { color: '#10b981', bg: '#ecfdf5', icon: '🩺' },
  Study: { color: '#6366f1', bg: '#eef2ff', icon: '📚' },
  Other: { color: '#64748b', bg: '#f8fafc', icon: '🏷️' },
};

const PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'Cash', 'Card', 'NetBanking'];
const QUICK_AMOUNTS = [50, 100, 200, 500, 1000];

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  visible,
  onClose,
  onAddExpense,
}) => {
  const { colors, isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);

  const handleAddQuickAmount = (val: number) => {
    const current = parseFloat(amountStr) || 0;
    setAmountStr((current + val).toString());
  };

  const handleSave = () => {
    const amount = parseFloat(amountStr);
    if (!title.trim() || isNaN(amount) || amount <= 0) return;

    onAddExpense({
      title: title.trim(),
      amount,
      category,
      paymentMethod,
      date: new Date().toISOString().split('T')[0],
      notes: notes.trim() ? notes.trim() : undefined,
      isRecurring,
    });

    // Reset
    setTitle('');
    setAmountStr('');
    setCategory('Food');
    setPaymentMethod('UPI');
    setNotes('');
    setIsRecurring(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={[
                styles.sheetContainer,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {/* Header */}
              <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
                <View>
                  <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
                    Log Expense
                  </Text>
                  <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                    Track spend & payment mode in ₹
                  </Text>
                </View>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.closeBtn, { backgroundColor: colors.cardSubtle }]}
                  onPress={onClose}
                >
                  <X size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.formScroll}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* 1. Amount Input */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    AMOUNT (₹ INR) *
                  </Text>
                  <View
                    style={[
                      styles.amountInputRow,
                      {
                        backgroundColor: colors.cardSubtle,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <IndianRupee size={22} color={colors.textAccent} />
                    <TextInput
                      style={[styles.amountInput, { color: colors.textPrimary }]}
                      placeholder="0.00"
                      placeholderTextColor={colors.textTertiary}
                      keyboardType="numeric"
                      value={amountStr}
                      onChangeText={setAmountStr}
                      autoFocus
                    />
                  </View>

                  {/* Quick Amount Chips */}
                  <View style={styles.quickChipsRow}>
                    {QUICK_AMOUNTS.map((val) => (
                      <TouchableOpacity
                        key={val}
                        activeOpacity={0.7}
                        style={[
                          styles.quickChip,
                          {
                            backgroundColor: colors.cardSubtle,
                            borderColor: colors.border,
                          },
                        ]}
                        onPress={() => handleAddQuickAmount(val)}
                      >
                        <Text style={[styles.quickChipText, { color: colors.textPrimary }]}>
                          +₹{val}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* 2. Title / Description */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    WHAT DID YOU SPEND ON? *
                  </Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: colors.cardSubtle,
                        borderColor: colors.border,
                        color: colors.textPrimary,
                      },
                    ]}
                    placeholder="e.g. Lunch at Cafe, Metro recharge, Movie tickets"
                    placeholderTextColor={colors.textTertiary}
                    value={title}
                    onChangeText={setTitle}
                  />
                </View>

                {/* 3. Category (Prominent Food & Enjoyment) */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    CATEGORY
                  </Text>
                  <View style={styles.categoriesGrid}>
                    {CANONICAL_CATEGORIES.map((cat) => {
                      const isSelected = category === cat;
                      const catTheme = CATEGORY_THEME[cat] || CATEGORY_THEME.Other;
                      return (
                        <TouchableOpacity
                          key={cat}
                          activeOpacity={0.7}
                          style={[
                            styles.categoryChip,
                            {
                              backgroundColor: isSelected
                                ? catTheme.color
                                : isDark
                                ? colors.cardSubtle
                                : catTheme.bg,
                              borderColor: isSelected ? catTheme.color : colors.border,
                            },
                          ]}
                          onPress={() => setCategory(cat)}
                        >
                          <Text style={styles.categoryIcon}>{catTheme.icon}</Text>
                          <Text
                            style={[
                              styles.categoryChipText,
                              {
                                color: isSelected
                                  ? '#ffffff'
                                  : isDark
                                  ? colors.textPrimary
                                  : catTheme.color,
                                fontWeight: isSelected ? '700' : '600',
                              },
                            ]}
                          >
                            {cat}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* 4. Payment Method */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    PAYMENT METHOD
                  </Text>
                  <View style={styles.methodsRow}>
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = paymentMethod === method;
                      return (
                        <TouchableOpacity
                          key={method}
                          activeOpacity={0.7}
                          style={[
                            styles.methodChip,
                            {
                              backgroundColor: isSelected
                                ? colors.textAccent
                                : colors.cardSubtle,
                              borderColor: isSelected
                                ? colors.textAccent
                                : colors.border,
                            },
                          ]}
                          onPress={() => setPaymentMethod(method)}
                        >
                          <Text
                            style={[
                              styles.methodChipText,
                              {
                                color: isSelected ? '#ffffff' : colors.textSecondary,
                                fontWeight: isSelected ? '700' : '600',
                              },
                            ]}
                          >
                            {method}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* 5. Notes */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    OPTIONAL NOTES
                  </Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: colors.cardSubtle,
                        borderColor: colors.border,
                        color: colors.textPrimary,
                      },
                    ]}
                    placeholder="e.g. Split with Rahul, GPay ref #1234"
                    placeholderTextColor={colors.textTertiary}
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>

                {/* 6. Recurring Bill Toggle */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.recurringRow,
                    {
                      backgroundColor: colors.cardSubtle,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setIsRecurring(!isRecurring)}
                >
                  <View style={styles.recurringInfo}>
                    <Text style={[styles.recurringTitle, { color: colors.textPrimary }]}>
                      Recurring Monthly Bill / Subscription
                    </Text>
                    <Text style={[styles.recurringSub, { color: colors.textSecondary }]}>
                      Includes in recurring reminders
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.checkbox,
                      { borderColor: colors.border },
                      isRecurring && {
                        backgroundColor: colors.textAccent,
                        borderColor: colors.textAccent,
                      },
                    ]}
                  >
                    {isRecurring && <Check size={14} color="#ffffff" strokeWidth={3} />}
                  </View>
                </TouchableOpacity>
              </ScrollView>

              {/* Footer Save Button */}
              <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.saveBtn,
                    { backgroundColor: colors.textAccent },
                    (!title.trim() || !amountStr || parseFloat(amountStr) <= 0) &&
                      styles.saveBtnDisabled,
                  ]}
                  onPress={handleSave}
                  disabled={!title.trim() || !amountStr || parseFloat(amountStr) <= 0}
                >
                  <Text style={styles.saveBtnText}>Save Expense</Text>
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderWidth: 1,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formScroll: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  section: {
    marginBottom: SPACING.md + 4,
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 52,
    gap: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    gap: 5,
  },
  categoryIcon: {
    fontSize: 13,
  },
  categoryChipText: {
    fontSize: 12.5,
  },
  methodsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  methodChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  methodChipText: {
    fontSize: 13,
  },
  recurringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.lg,
  },
  recurringInfo: {
    flex: 1,
    gap: 2,
  },
  recurringTitle: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  recurringSub: {
    fontSize: 11.5,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
});
