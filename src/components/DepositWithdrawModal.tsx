import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { X } from 'lucide-react-native';
import { SavingsJar } from '../types/savings';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';

interface DepositWithdrawModalProps {
  visible: boolean;
  jar: SavingsJar | null;
  mode: 'deposit' | 'withdraw';
  onClose: () => void;
  onSubmit: (jarId: string, amount: number, type: 'deposit' | 'withdraw', note?: string) => void;
}

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

export const DepositWithdrawModal: React.FC<DepositWithdrawModalProps> = ({
  visible,
  jar,
  mode,
  onClose,
  onSubmit,
}) => {
  const { colors } = useTheme();
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');

  if (!jar) return null;

  const isDeposit = mode === 'deposit';
  const jarColor = jar.color || (isDeposit ? '#16a34a' : '#ea580c');

  const handleQuickAdd = (val: number) => {
    const cur = parseFloat(amountStr) || 0;
    setAmountStr((cur + val).toString());
  };

  const handleSubmit = () => {
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) return;

    if (!isDeposit && amount > jar.currentAmount) {
      Alert.alert(
        'Insufficient Balance',
        `Cannot withdraw more than current balance (${formatINR(jar.currentAmount)}).`
      );
      return;
    }

    onSubmit(jar.id, amount, mode, note.trim() || undefined);
    setAmountStr('');
    setNote('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={[
                styles.modalContent,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {/* Header */}
              <View style={styles.header}>
                <View>
                  <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
                    {isDeposit ? 'Add Money to Jar' : 'Withdraw from Jar'}
                  </Text>
                  <Text style={[styles.jarSubtext, { color: colors.textTertiary }]}>
                    {jar.name} • Balance: {formatINR(jar.currentAmount)}
                  </Text>
                </View>
                <TouchableOpacity activeOpacity={0.7} style={styles.closeBtn} onPress={onClose}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Amount Input */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  AMOUNT (₹)
                </Text>
                <View
                  style={[
                    styles.amountInputRow,
                    { backgroundColor: colors.cardSubtle, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.rupeePrefix, { color: colors.textPrimary }]}>₹</Text>
                  <TextInput
                    style={[styles.amountInput, { color: colors.textPrimary }]}
                    placeholder="0"
                    placeholderTextColor={colors.textTertiary}
                    value={amountStr}
                    onChangeText={setAmountStr}
                    keyboardType="numeric"
                    autoFocus
                  />
                </View>

                {/* Quick Chips */}
                <View style={styles.quickChipsRow}>
                  {QUICK_AMOUNTS.map((amt) => (
                    <TouchableOpacity
                      key={amt}
                      activeOpacity={0.7}
                      style={[
                        styles.chipButton,
                        { backgroundColor: colors.cardSubtle, borderColor: colors.border },
                      ]}
                      onPress={() => handleQuickAdd(amt)}
                    >
                      <Text style={[styles.chipText, { color: colors.textSecondary }]}>
                        +₹{amt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Note Input */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  NOTE (OPTIONAL)
                </Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.cardSubtle,
                      color: colors.textPrimary,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder={isDeposit ? 'e.g. Monthly stipend, bonus' : 'e.g. Book purchase, emergency'}
                  placeholderTextColor={colors.textTertiary}
                  value={note}
                  onChangeText={setNote}
                />
              </View>

              {/* Actions */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.cancelBtn, { backgroundColor: colors.cardSubtle }]}
                  onPress={onClose}
                >
                  <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.confirmBtn,
                    { backgroundColor: jarColor },
                    !amountStr.trim() && styles.btnDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={!amountStr.trim()}
                >
                  <Text style={styles.confirmText}>
                    {isDeposit ? 'Confirm Deposit' : 'Confirm Withdrawal'}
                  </Text>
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
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderWidth: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl + 16,
    gap: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  jarSubtext: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
  },
  rupeePrefix: {
    fontSize: 24,
    fontWeight: '700',
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 26,
    fontWeight: '800',
    paddingVertical: SPACING.sm,
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  chipButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  textInput: {
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: 14,
    borderWidth: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingTop: SPACING.xs,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '700',
  },
  confirmBtn: {
    flex: 2,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
