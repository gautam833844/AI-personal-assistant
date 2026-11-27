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
import { X, PiggyBank } from 'lucide-react-native';
import { SavingsJar } from '../types/savings';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface AddJarModalProps {
  visible: boolean;
  onClose: () => void;
  onAddJar: (jar: Omit<SavingsJar, 'id' | 'currentAmount' | 'history'>) => void;
}

const JAR_COLORS = ['#16a34a', '#2563eb', '#9333ea', '#ea580c', '#0284c7', '#e11d48'];

export const AddJarModal: React.FC<AddJarModalProps> = ({
  visible,
  onClose,
  onAddJar,
}) => {
  const [name, setName] = useState('');
  const [targetAmountStr, setTargetAmountStr] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [color, setColor] = useState(JAR_COLORS[0]);

  const handleSave = () => {
    const targetAmount = parseFloat(targetAmountStr);
    if (!name.trim() || isNaN(targetAmount) || targetAmount <= 0) return;

    onAddJar({
      name: name.trim(),
      targetAmount,
      targetDate: targetDate.trim() || undefined,
      color,
    });

    setName('');
    setTargetAmountStr('');
    setTargetDate('');
    setColor(JAR_COLORS[0]);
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
                <Text style={styles.headerTitle}>New Savings Jar</Text>
                <TouchableOpacity activeOpacity={0.7} style={styles.closeBtn} onPress={onClose}>
                  <X size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Name Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>GOAL NAME</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. New Phone, Emergency Fund, Trip"
                  placeholderTextColor={COLORS.textTertiary}
                  value={name}
                  onChangeText={setName}
                  autoFocus
                />
              </View>

              {/* Target Amount */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>TARGET AMOUNT (₹)</Text>
                <View style={styles.amountInputRow}>
                  <Text style={styles.rupeePrefix}>₹</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="50000"
                    placeholderTextColor={COLORS.textTertiary}
                    value={targetAmountStr}
                    onChangeText={setTargetAmountStr}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Target Date */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>TARGET DATE (OPTIONAL)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Dec 2026 or 2027-03-31"
                  placeholderTextColor={COLORS.textTertiary}
                  value={targetDate}
                  onChangeText={setTargetDate}
                />
              </View>

              {/* Color Theme */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>THEME COLOR</Text>
                <View style={styles.colorsRow}>
                  {JAR_COLORS.map((c) => {
                    const isSelected = color === c;
                    return (
                      <TouchableOpacity
                        key={c}
                        activeOpacity={0.7}
                        style={[
                          styles.colorCircle,
                          { backgroundColor: c },
                          isSelected && styles.colorCircleSelected,
                        ]}
                        onPress={() => setColor(c)}
                      />
                    );
                  })}
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actionsRow}>
                <TouchableOpacity activeOpacity={0.7} style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.createBtn,
                    (!name.trim() || !targetAmountStr.trim()) && styles.btnDisabled,
                  ]}
                  onPress={handleSave}
                  disabled={!name.trim() || !targetAmountStr.trim()}
                >
                  <Text style={styles.createText}>Create Jar</Text>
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
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
  },
  colorsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
  },
  colorCircleSelected: {
    borderWidth: 3,
    borderColor: '#0f172a',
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
  createBtn: {
    flex: 2,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.textAccent,
    alignItems: 'center',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  createText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
