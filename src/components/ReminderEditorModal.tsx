import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Trash2, X, Calendar } from 'lucide-react-native';
import { Reminder, ReminderDateCategory } from '../types/reminder';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface ReminderEditorModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (reminderData: {
    title: string;
    dateCategory: ReminderDateCategory;
    dateLabel: string;
    time: string;
  }) => void;
  onDelete?: (id: string) => void;
  initialReminder?: Reminder | null;
}

export const ReminderEditorModal: React.FC<ReminderEditorModalProps> = ({
  visible,
  onClose,
  onSave,
  onDelete,
  initialReminder,
}) => {
  const { colors, isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [dateCategory, setDateCategory] = useState<ReminderDateCategory>('today');
  const [timeText, setTimeText] = useState('4:00 PM');

  // Time preset options for quick mobile selection
  const timePresets = ['09:00 AM', '12:00 PM', '04:00 PM', '07:00 PM', '09:00 PM'];

  useEffect(() => {
    if (initialReminder) {
      setTitle(initialReminder.title);
      setDateCategory(initialReminder.dateCategory);
      setTimeText(initialReminder.time);
    } else {
      setTitle('');
      setDateCategory('today');
      // Default to 1 hour from now formatted
      const defaultTime = new Date(Date.now() + 60 * 60 * 1000);
      const formattedDefault = defaultTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      setTimeText(formattedDefault);
    }
  }, [initialReminder, visible]);

  const isEditing = Boolean(initialReminder);

  const handleSave = () => {
    if (!title.trim()) return;

    const dateLabel = dateCategory === 'today' ? 'Today' : 'Tomorrow';

    onSave({
      title: title.trim(),
      dateCategory,
      dateLabel,
      time: timeText.trim() || '12:00 PM',
    });

    onClose();
  };

  const handleDelete = () => {
    if (!initialReminder || !onDelete) return;

    Alert.alert(
      'Delete this reminder?',
      'Are you sure you want to delete this reminder?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete(initialReminder.id);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[styles.modalCard, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                {isEditing ? 'Edit Reminder' : 'New Reminder'}
              </Text>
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
                  contentContainerStyle={styles.formContent}
                  keyboardShouldPersistTaps="handled"
                >
                  {/* Title Field */}
                  <View style={styles.fieldGroup}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>REMINDER TITLE</Text>
                    <TextInput
                      style={[styles.textInput, { backgroundColor: colors.cardSubtle, borderColor: colors.border, color: colors.textPrimary }]}
                      placeholder="e.g., Call supplier"
                      placeholderTextColor={colors.textTertiary}
                      value={title}
                      onChangeText={setTitle}
                      autoFocus={!isEditing}
                    />
                  </View>

                  {/* Date Selector */}
                  <View style={styles.fieldGroup}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>DATE</Text>
                    <View style={styles.segmentedRow}>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={[
                          styles.segmentButton,
                          { backgroundColor: colors.cardSubtle },
                          dateCategory === 'today' && { backgroundColor: colors.accentSoft, borderColor: colors.textAccent },
                        ]}
                        onPress={() => setDateCategory('today')}
                      >
                        <Calendar
                          size={14}
                          color={dateCategory === 'today' ? colors.textAccent : colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.segmentText,
                            { color: dateCategory === 'today' ? colors.textAccent : colors.textSecondary },
                          ]}
                        >
                          Today
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={[
                          styles.segmentButton,
                          { backgroundColor: colors.cardSubtle },
                          dateCategory === 'upcoming' && { backgroundColor: colors.accentSoft, borderColor: colors.textAccent },
                        ]}
                        onPress={() => setDateCategory('upcoming')}
                      >
                        <Calendar
                          size={14}
                          color={dateCategory === 'upcoming' ? colors.textAccent : colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.segmentText,
                            { color: dateCategory === 'upcoming' ? colors.textAccent : colors.textSecondary },
                          ]}
                        >
                          Tomorrow
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Time Input & Presets */}
                  <View style={styles.fieldGroup}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>TIME</Text>
                    <TextInput
                      style={[styles.textInput, { backgroundColor: colors.cardSubtle, borderColor: colors.border, color: colors.textPrimary }]}
                      placeholder="e.g., 4:00 PM"
                      placeholderTextColor={colors.textTertiary}
                      value={timeText}
                      onChangeText={setTimeText}
                    />
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.presetScroll}
                    >
                      {timePresets.map((preset) => (
                        <TouchableOpacity
                          key={preset}
                          activeOpacity={0.7}
                          style={[
                            styles.presetChip,
                            { backgroundColor: colors.cardSubtle, borderColor: colors.border },
                            timeText === preset && { backgroundColor: colors.accentSoft, borderColor: colors.textAccent },
                          ]}
                          onPress={() => setTimeText(preset)}
                        >
                          <Text
                            style={[
                              styles.presetChipText,
                              { color: timeText === preset ? colors.textAccent : colors.textSecondary },
                            ]}
                          >
                            {preset}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </ScrollView>

                  {/* Actions */}
                <View style={[styles.actionRow, { borderTopColor: colors.borderSubtle }]}>
                  {isEditing && onDelete ? (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={[styles.deleteBtn, isDark && { backgroundColor: 'rgba(225, 29, 72, 0.2)' }]}
                      onPress={handleDelete}
                      accessibilityLabel="Delete reminder"
                    >
                      <Trash2 size={18} color="#e11d48" />
                    </TouchableOpacity>
                  ) : null}

                  <View style={styles.actionRight}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={styles.cancelBtn}
                      onPress={onClose}
                    >
                      <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={[
                        styles.saveBtn,
                        { backgroundColor: colors.textAccent },
                        !title.trim() && styles.saveBtnDisabled,
                      ]}
                      onPress={handleSave}
                      disabled={!title.trim()}
                    >
                      <Text style={styles.saveBtnText}>
                        {isEditing ? 'Save' : 'Save Reminder'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  keyboardContainer: {
    width: '100%',
    maxWidth: 420,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    gap: SPACING.md,
    maxHeight: '90%',
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formScroll: {
    maxHeight: 380,
  },
  formContent: {
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14.5,
    color: COLORS.textPrimary,
    backgroundColor: '#fafbfc',
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardSubtle,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  segmentButtonActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.textAccent,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.textAccent,
  },
  presetScroll: {
    gap: 6,
    paddingTop: 4,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.textAccent,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  presetChipTextActive: {
    color: COLORS.textAccent,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: '#ffe4e6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginLeft: 'auto',
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveBtn: {
    backgroundColor: COLORS.textAccent,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: RADIUS.md,
  },
  saveBtnDisabled: {
    opacity: 0.4,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
