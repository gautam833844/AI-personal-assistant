import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { PriorityType, TaskDateCategory, Task, RecurrenceInterval } from '../types/task';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  fixedDateLabel?: string;
}

const COMMON_TAGS = ['#college', '#bills', '#work', '#personal'];
const RECURRENCE_OPTIONS: { id: RecurrenceInterval; label: string }[] = [
  { id: 'none', label: 'One-off' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  visible,
  onClose,
  onAddTask,
  fixedDateLabel,
}) => {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [dateCategory, setDateCategory] = useState<TaskDateCategory>('today');
  const [time, setTime] = useState('');
  const [priority, setPriority] = useState<PriorityType>('normal');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [recurrence, setRecurrence] = useState<RecurrenceInterval>('none');
  const [amountStr, setAmountStr] = useState('');

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetFields = () => {
    setTitle('');
    setDateCategory('today');
    setTime('');
    setPriority('normal');
    setSelectedTags([]);
    setRecurrence('none');
    setAmountStr('');
  };

  const handleSave = () => {
    if (!title.trim()) return;

    const parsedAmount = parseFloat(amountStr);

    onAddTask({
      title: title.trim(),
      dateCategory,
      dateLabel: dateCategory === 'today' ? 'Today' : 'Tomorrow',
      time: time.trim() ? time.trim() : undefined,
      priority,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      recurrence: recurrence !== 'none' ? recurrence : undefined,
      amount: !isNaN(parsedAmount) && parsedAmount > 0 ? parsedAmount : undefined,
    });

    resetFields();
    onClose();
  };

  const handleCancel = () => {
    resetFields();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <Pressable style={styles.overlay} onPress={handleCancel}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              New Task
            </Text>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={styles.scrollBody}
              contentContainerStyle={styles.scrollContent}
            >
              {/* Task Title Input */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  TASK NAME
                </Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      borderColor: colors.border,
                      color: colors.textPrimary,
                      backgroundColor: colors.cardSubtle,
                    },
                  ]}
                  placeholder="e.g., Prepare Presentation"
                  placeholderTextColor={colors.textTertiary}
                  value={title}
                  onChangeText={setTitle}
                  autoFocus
                />
              </View>

              {/* Date Selector */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  DATE
                </Text>
                {fixedDateLabel ? (
                  <View
                    style={[
                      styles.segmentButton,
                      {
                        backgroundColor: colors.accentSoft,
                        borderColor: colors.textAccent,
                      },
                    ]}
                  >
                    <Text style={[styles.segmentText, { color: colors.textAccent }]}>
                      Scheduled for {fixedDateLabel}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.segmentedRow}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={[
                        styles.segmentButton,
                        { backgroundColor: colors.cardSubtle },
                        dateCategory === 'today' && {
                          backgroundColor: colors.accentSoft,
                          borderColor: colors.textAccent,
                        },
                      ]}
                      onPress={() => setDateCategory('today')}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          {
                            color:
                              dateCategory === 'today'
                                ? colors.textAccent
                                : colors.textSecondary,
                          },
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
                        dateCategory === 'upcoming' && {
                          backgroundColor: colors.accentSoft,
                          borderColor: colors.textAccent,
                        },
                      ]}
                      onPress={() => setDateCategory('upcoming')}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          {
                            color:
                              dateCategory === 'upcoming'
                                ? colors.textAccent
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        Tomorrow
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

                  {/* Optional Time Input */}
                  <View style={styles.fieldGroup}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                      TIME (OPTIONAL)
                    </Text>
                    <TextInput
                      style={[
                        styles.textInput,
                        {
                          borderColor: colors.border,
                          color: colors.textPrimary,
                          backgroundColor: colors.cardSubtle,
                        },
                      ]}
                      placeholder="e.g., 6:00 PM"
                      placeholderTextColor={colors.textTertiary}
                      value={time}
                      onChangeText={setTime}
                    />
                  </View>

                  {/* Priority Selector */}
                  <View style={styles.fieldGroup}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                      PRIORITY
                    </Text>
                    <View style={styles.segmentedRow}>
                      {(['low', 'normal', 'high'] as PriorityType[]).map((p) => {
                        const isSelected = priority === p;
                        return (
                          <TouchableOpacity
                            key={p}
                            activeOpacity={0.7}
                            style={[
                              styles.segmentButton,
                              { backgroundColor: colors.cardSubtle },
                              isSelected && {
                                backgroundColor: colors.accentSoft,
                                borderColor: colors.textAccent,
                              },
                            ]}
                            onPress={() => setPriority(p)}
                          >
                            <Text
                              style={[
                                styles.segmentText,
                                {
                                  color: isSelected
                                    ? colors.textAccent
                                    : colors.textSecondary,
                                },
                              ]}
                            >
                              {p.charAt(0).toUpperCase() + p.slice(1)}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Tags Selector */}
                  <View style={styles.fieldGroup}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                      TAGS (OPTIONAL)
                    </Text>
                    <View style={styles.tagsRow}>
                      {COMMON_TAGS.map((tag) => {
                        const isSelected = selectedTags.includes(tag);
                        return (
                          <TouchableOpacity
                            key={tag}
                            activeOpacity={0.7}
                            style={[
                              styles.tagChip,
                              {
                                backgroundColor: isSelected
                                  ? colors.accentSoft
                                  : colors.cardSubtle,
                                borderColor: isSelected
                                  ? colors.textAccent
                                  : colors.border,
                              },
                            ]}
                            onPress={() => toggleTag(tag)}
                          >
                            <Text
                              style={[
                                styles.tagText,
                                {
                                  color: isSelected
                                    ? colors.textAccent
                                    : colors.textSecondary,
                                  fontWeight: isSelected ? '700' : '600',
                                },
                              ]}
                            >
                              {tag}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Recurrence Selector */}
                  <View style={styles.fieldGroup}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                      RECURRENCE
                    </Text>
                    <View style={styles.segmentedRow}>
                      {RECURRENCE_OPTIONS.map((item) => {
                        const isSelected = recurrence === item.id;
                        return (
                          <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.7}
                            style={[
                              styles.segmentButton,
                              { backgroundColor: colors.cardSubtle },
                              isSelected && {
                                backgroundColor: colors.accentSoft,
                                borderColor: colors.textAccent,
                              },
                            ]}
                            onPress={() => setRecurrence(item.id)}
                          >
                            <Text
                              style={[
                                styles.segmentText,
                                {
                                  color: isSelected
                                    ? colors.textAccent
                                    : colors.textSecondary,
                                },
                              ]}
                            >
                              {item.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Optional Bill Amount if bills tag or recurring */}
                  {(selectedTags.includes('#bills') || recurrence === 'monthly') && (
                    <View style={styles.fieldGroup}>
                      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                        BILL AMOUNT (₹ OPTIONAL)
                      </Text>
                      <TextInput
                        style={[
                          styles.textInput,
                          {
                            borderColor: colors.border,
                            color: colors.textPrimary,
                            backgroundColor: colors.cardSubtle,
                          },
                        ]}
                        placeholder="e.g. 850"
                        placeholderTextColor={colors.textTertiary}
                        value={amountStr}
                        onChangeText={setAmountStr}
                        keyboardType="numeric"
                      />
                    </View>
                  )}
                </ScrollView>

                {/* Actions */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.cancelButton}
                    onPress={handleCancel}
                  >
                    <Text
                      style={[styles.cancelButtonText, { color: colors.textSecondary }]}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={[
                      styles.submitButton,
                      { backgroundColor: colors.textAccent },
                      !title.trim() && styles.submitButtonDisabled,
                    ]}
                    onPress={handleSave}
                    disabled={!title.trim()}
                  >
                    <Text style={styles.submitButtonText}>Add Task</Text>
                  </TouchableOpacity>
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
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  keyboardContainer: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
  },
  modalCard: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    gap: SPACING.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  scrollBody: {
    maxHeight: 420,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14.5,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
    paddingTop: SPACING.xs,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 12,
  },
});
