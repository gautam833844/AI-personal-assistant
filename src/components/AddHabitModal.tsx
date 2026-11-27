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
import { X, Flame } from 'lucide-react-native';
import { Habit } from '../types/habit';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface AddHabitModalProps {
  visible: boolean;
  onClose: () => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'completedDates' | 'currentStreak' | 'bestStreak'>) => void;
}

const HABIT_ICONS = [
  { name: 'Droplet', label: 'Water' },
  { name: 'Dumbbell', label: 'Fitness' },
  { name: 'BookOpen', label: 'Reading' },
  { name: 'Code', label: 'Coding' },
  { name: 'Sparkles', label: 'Mindset' },
];

const HABIT_COLORS = ['#0284c7', '#e11d48', '#9333ea', '#16a34a', '#ea580c', '#eab308'];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
  visible,
  onClose,
  onAddHabit,
}) => {
  const [title, setTitle] = useState('');
  const [iconName, setIconName] = useState('Sparkles');
  const [color, setColor] = useState(HABIT_COLORS[0]);

  const handleSave = () => {
    if (!title.trim()) return;

    onAddHabit({
      title: title.trim(),
      iconName,
      color,
    });

    setTitle('');
    setIconName('Sparkles');
    setColor(HABIT_COLORS[0]);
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
              <View style={styles.header}>
                <Text style={styles.headerTitle}>New Daily Habit</Text>
                <TouchableOpacity activeOpacity={0.7} style={styles.closeBtn} onPress={onClose}>
                  <X size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>HABIT TITLE</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Meditate 10 mins, Drink Green Tea"
                  placeholderTextColor={COLORS.textTertiary}
                  value={title}
                  onChangeText={setTitle}
                  autoFocus
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>CATEGORY ICON</Text>
                <View style={styles.iconsRow}>
                  {HABIT_ICONS.map((item) => {
                    const isSelected = iconName === item.name;
                    return (
                      <TouchableOpacity
                        key={item.name}
                        activeOpacity={0.7}
                        style={[styles.iconChip, isSelected && styles.iconChipSelected]}
                        onPress={() => setIconName(item.name)}
                      >
                        <Text style={[styles.iconChipText, isSelected && styles.iconChipTextSelected]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>THEME COLOR</Text>
                <View style={styles.colorsRow}>
                  {HABIT_COLORS.map((c) => {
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

              <View style={styles.actionsRow}>
                <TouchableOpacity activeOpacity={0.7} style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.saveBtn, !title.trim() && styles.btnDisabled]}
                  onPress={handleSave}
                  disabled={!title.trim()}
                >
                  <Text style={styles.saveText}>Start Habit</Text>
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
  iconsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconChipSelected: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.textAccent,
  },
  iconChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  iconChipTextSelected: {
    color: COLORS.textAccent,
    fontWeight: '700',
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
  saveBtn: {
    flex: 2,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.textAccent,
    alignItems: 'center',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  saveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
