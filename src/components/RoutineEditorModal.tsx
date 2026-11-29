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
import { X, Trash2 } from 'lucide-react-native';
import { RoutineItem, RoutinePeriod } from '../types/routine';
import { formatRoutineRangeLabel, inferRoutinePeriod } from '../data/sampleRoutine';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface RoutineEditorModalProps {
  visible: boolean;
  initialItem?: RoutineItem | null;
  onClose: () => void;
  onSave: (itemData: Omit<RoutineItem, 'id' | 'notificationId'>) => void;
  onDelete?: (id: string) => void;
}

const PERIOD_OPTIONS: { id: RoutinePeriod; label: string }[] = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
];

function parseClockInput(input: string): { hour: number; minute: number } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const match12 = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = match12[2] ? parseInt(match12[2], 10) : 0;
    const meridiem = match12[3].toUpperCase();
    if (h < 1 || h > 12 || m < 0 || m > 59) return null;
    if (meridiem === 'PM' && h < 12) h += 12;
    if (meridiem === 'AM' && h === 12) h = 0;
    return { hour: h, minute: m };
  }

  const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const h = parseInt(match24[1], 10);
    const m = parseInt(match24[2], 10);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return { hour: h, minute: m };
  }

  return null;
}

function formatHHMM24(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export const RoutineEditorModal: React.FC<RoutineEditorModalProps> = ({
  visible,
  initialItem,
  onClose,
  onSave,
  onDelete,
}) => {
  const { colors, isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [startTimeText, setStartTimeText] = useState('09:00 AM');
  const [endTimeText, setEndTimeText] = useState('');
  const [period, setPeriod] = useState<RoutinePeriod>('morning');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialItem) {
      setTitle(initialItem.title);
      const parts = initialItem.timeRangeLabel.split(' - ');
      setStartTimeText(parts[0] || formatHHMM24(initialItem.startHour, initialItem.startMinute));
      setEndTimeText(parts[1] || '');
      setPeriod(initialItem.period);
      setErrorMsg(null);
    } else {
      setTitle('');
      setStartTimeText('08:00 AM');
      setEndTimeText('08:30 AM');
      setPeriod('morning');
      setErrorMsg(null);
    }
  }, [initialItem, visible]);

  const handleStartBlur = () => {
    const parsed = parseClockInput(startTimeText);
    if (parsed) {
      setPeriod(inferRoutinePeriod(parsed.hour));
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      setErrorMsg('Please enter an activity title.');
      return;
    }

    const startParsed = parseClockInput(startTimeText);
    if (!startParsed) {
      setErrorMsg('Enter start time like "09:00 AM" or "14:30".');
      return;
    }

    let endParsed: { hour: number; minute: number } | null = null;
    if (endTimeText.trim()) {
      endParsed = parseClockInput(endTimeText);
      if (!endParsed) {
        setErrorMsg('Enter end time like "10:30 AM" or leave blank.');
        return;
      }
    }

    const timeRangeLabel = formatRoutineRangeLabel(
      startParsed.hour,
      startParsed.minute,
      endParsed?.hour,
      endParsed?.minute
    );

    onSave({
      title: title.trim(),
      period,
      startHour: startParsed.hour,
      startMinute: startParsed.minute,
      endHour: endParsed?.hour ?? startParsed.hour,
      endMinute: endParsed?.minute ?? startParsed.minute,
      timeRangeLabel,
      enabled: initialItem ? initialItem.enabled : true,
    });

    onClose();
  };

  const handleDelete = () => {
    if (!initialItem || !onDelete) return;
    Alert.alert('Delete Routine Block', `Remove "${initialItem.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          onDelete(initialItem.id);
          onClose();
        },
      },
    ]);
  };

  const isEditing = Boolean(initialItem);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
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
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                {isEditing ? 'Edit Routine Block' : 'Add Routine Block'}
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
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  ACTIVITY NAME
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
                  placeholder="e.g., System Design Practice"
                  placeholderTextColor={colors.textTertiary}
                  value={title}
                  onChangeText={setTitle}
                  autoFocus={!isEditing}
                />
              </View>

              <View style={styles.timeRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                    START TIME *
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
                    placeholder="09:00 AM"
                    placeholderTextColor={colors.textTertiary}
                    value={startTimeText}
                    onChangeText={setStartTimeText}
                    onBlur={handleStartBlur}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                    END TIME (OPTIONAL)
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
                    placeholder="10:30 AM"
                    placeholderTextColor={colors.textTertiary}
                    value={endTimeText}
                    onChangeText={setEndTimeText}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  PERIOD
                </Text>
                <View style={styles.segmentedRow}>
                  {PERIOD_OPTIONS.map((opt) => {
                    const isSelected = period === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        activeOpacity={0.7}
                        style={[
                          styles.segmentBtn,
                          {
                            backgroundColor: isSelected ? colors.accentSoft : colors.cardSubtle,
                            borderColor: isSelected ? colors.textAccent : colors.border,
                          },
                        ]}
                        onPress={() => setPeriod(opt.id)}
                      >
                        <Text
                          style={[
                            styles.segmentText,
                            { color: isSelected ? colors.textAccent : colors.textSecondary },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
            </ScrollView>

            <View style={[styles.actionRow, { borderTopColor: colors.borderSubtle }]}>
              {isEditing && onDelete ? (
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.deleteBtn,
                    isDark && { backgroundColor: 'rgba(225, 29, 72, 0.2)' },
                  ]}
                  onPress={handleDelete}
                >
                  <Trash2 size={18} color="#e11d48" />
                </TouchableOpacity>
              ) : null}

              <View style={styles.actionRight}>
                <TouchableOpacity activeOpacity={0.7} style={styles.cancelBtn} onPress={onClose}>
                  <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.saveBtn, { backgroundColor: colors.textAccent }]}
                  onPress={handleSave}
                >
                  <Text style={styles.saveBtnText}>
                    {isEditing ? 'Save Changes' : 'Add Block'}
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
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  keyboardContainer: {
    width: '100%',
    maxWidth: 420,
  },
  modalCard: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    gap: SPACING.md,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formScroll: {
    maxHeight: 340,
  },
  formContent: {
    gap: SPACING.md,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14,
  },
  timeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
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
  },
  saveBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: RADIUS.md,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
