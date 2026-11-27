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
} from 'react-native';
import { X, Plus, Minus } from 'lucide-react-native';
import { SavingsJar } from '../types/savings';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';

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
      alert(`Cannot withdraw more than current balance (${formatINR(jar.currentAmount)})`);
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
              style={styles.modalContent}
            >
              {/* Header */}
              <View style={styles.header}>
                <View>
                  <Text style={styles.headerTitle}>
                    {isDeposit ? 'Add Money to Jar' : 'Withdraw from Jar'}
                  </Text>
                  <Text style={styles.jarSubtext}>
                    {jar.name} • Balance: {formatINR(jar.currentAmount)}
                  </Text>
                </View>
                <TouchableOpacity activeOpacity={0.7} style={styles.closeBtn} onPress={onClose}>
                  <X size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Amount Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>AMOUNT (₹)</Text>
                <View style={styles.amountInputRow}>
                  <Text style={styles.rupeePrefix}>₹</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0"
                    placeholderTextColor={COLORS.textTertiary}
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
                      style={styles.chipButton}
                      onPress={() => handleQuickAdd(amt)}
                    >
                      <Text style={styles.chipText}>+₹{amt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Note Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>NOTE (OPTIONAL)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder={isDeposit ? 'e.g. Monthly stipend, bonus' : 'e.g. Book purchase, emergency'}
                  placeholderTextColor={COLORS.textTertiary}
                  value={note}
                  onChangeText={setNote}
                />
              </View>

              {/* Actions */}
              <View style={styles.actionsRow}>
                <TouchableOpacity activeOpacity={0.7} style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.confirmBtn, { backgroundColor: jarColor }, !amountStr.trim() && styles.btnDisabled]}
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
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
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
    color: COLORS.textPrimary,
  },
  jarSubtext: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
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
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardSubtle,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rupeePrefix: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  chipButton: {
    backgroundColor: COLORS.cardSubtle,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  textInput: {
    backgroundColor: COLORS.cardSubtle,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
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
    backgroundColor: COLORS.cardSubtle,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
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
