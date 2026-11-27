import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  Animated,
} from 'react-native';
import {
  Sparkles,
  ArrowRight,
  X,
  CheckCircle2,
  Wallet,
  CheckSquare,
  Tag,
  Calendar,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react-native';
import { Expense } from '../types/expense';
import { Task } from '../types/task';
import { parseQuickCapture, QuickCaptureType, ParsedQuickCapture } from '../utils/quickCaptureParser';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';

interface QuickCaptureBarProps {
  onAddExpense?: (expense: Omit<Expense, 'id'>) => void;
  onAddTask?: (task: Omit<Task, 'id' | 'completed'>) => void;
}

export const QuickCaptureBar: React.FC<QuickCaptureBarProps> = ({
  onAddExpense,
  onAddTask,
}) => {
  const { colors, isDark } = useTheme();

  const [text, setText] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [forcedType, setForcedType] = useState<QuickCaptureType | undefined>(undefined);
  const [confirmationToast, setConfirmationToast] = useState<{
    type: 'expense' | 'task';
    message: string;
  } | null>(null);

  const toastFadeAnim = useMemo(() => new Animated.Value(0), []);

  // Parse live preview
  const parsed: ParsedQuickCapture | null = useMemo(() => {
    return parseQuickCapture(text, forcedType);
  }, [text, forcedType]);

  // Reset forcedType when text is cleared
  useEffect(() => {
    if (!text.trim()) {
      setForcedType(undefined);
    }
  }, [text]);

  const showToast = (type: 'expense' | 'task', message: string) => {
    setConfirmationToast({ type, message });
    toastFadeAnim.setValue(0);
    Animated.timing(toastFadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(toastFadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setConfirmationToast(null);
      });
    }, 2400);
  };

  const handleSubmit = () => {
    if (!parsed) return;

    if (parsed.type === 'expense') {
      if (!parsed.amount || parsed.amount <= 0) {
        return;
      }

      if (onAddExpense) {
        onAddExpense({
          title: parsed.title,
          amount: parsed.amount,
          category: parsed.category,
          paymentMethod: parsed.paymentMethod,
          date: parsed.date,
          tag: parsed.tag,
        });
      }

      showToast(
        'expense',
        `Logged ${formatINR(parsed.amount)} in ${parsed.category} (${parsed.paymentMethod})`
      );
    } else {
      // Task
      if (!parsed.title.trim()) return;

      if (onAddTask) {
        onAddTask({
          title: parsed.title,
          dateCategory: parsed.dateCategory,
          dateLabel: parsed.dateLabel,
          priority: parsed.priority,
          tags: parsed.tags.length > 0 ? parsed.tags : undefined,
          amount: parsed.amount,
        });
      }

      const billText = parsed.amount ? ` · ${formatINR(parsed.amount)}` : '';
      showToast(
        'task',
        `Added task "${parsed.title}" for ${parsed.dateLabel}${billText}`
      );
    }

    // Auto-clear and dismiss keyboard
    setText('');
    setForcedType(undefined);
    Keyboard.dismiss();
  };

  const handleToggleMode = () => {
    if (!parsed) return;
    const nextType: QuickCaptureType = parsed.type === 'expense' ? 'task' : 'expense';
    setForcedType(nextType);
  };

  const canSubmit = useMemo(() => {
    if (!parsed) return false;
    if (parsed.type === 'expense') {
      return parsed.amount > 0 && parsed.title.trim().length > 0;
    }
    return parsed.title.trim().length > 0;
  }, [parsed]);

  return (
    <View style={styles.container}>
      {/* Input Bar */}
      <View
        style={[
          styles.inputCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: isDark
                ? 'rgba(56, 189, 248, 0.15)'
                : 'rgba(37, 99, 235, 0.1)',
            },
          ]}
        >
          <Sparkles size={16} color={colors.textAccent} />
        </View>

        <TextInput
          style={[styles.textInput, { color: colors.textPrimary }]}
          value={text}
          onChangeText={setText}
          placeholder="Quick capture (e.g. 'Lunch ₹180 upi' or 'Lab report tomorrow !high')"
          placeholderTextColor={colors.textTertiary}
          returnKeyType="done"
          onSubmitEditing={canSubmit ? handleSubmit : undefined}
          accessibilityLabel="Quick capture bar"
        />

        {text.length > 0 ? (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => {
              setText('');
              setForcedType(undefined);
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear input"
          >
            <X size={15} color={colors.textTertiary} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => setShowHints((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel="Toggle quick capture examples"
          >
            <HelpCircle
              size={15}
              color={showHints ? colors.textAccent : colors.textTertiary}
            />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          disabled={!canSubmit}
          style={[
            styles.submitBtn,
            {
              backgroundColor: canSubmit
                ? colors.textAccent
                : colors.cardSubtle,
            },
          ]}
          onPress={handleSubmit}
          accessibilityRole="button"
          accessibilityLabel="Submit quick capture"
        >
          <ArrowRight
            size={16}
            color={canSubmit ? '#ffffff' : colors.textTertiary}
          />
        </TouchableOpacity>
      </View>

      {/* Tap-to-Try Examples when ? toggled */}
      {showHints && text.trim().length === 0 && (
        <View style={styles.previewContainer}>
          {[
            'Lunch ₹180 upi',
            'Movie & snacks ₹350 #enjoy',
            'Submit lab report tomorrow !high #gitam',
          ].map((sample) => (
            <TouchableOpacity
              key={sample}
              activeOpacity={0.7}
              style={[
                styles.detailPill,
                {
                  backgroundColor: colors.cardSubtle,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => {
                setText(sample);
                setShowHints(false);
              }}
            >
              <Text style={[styles.detailPillText, { color: colors.textAccent }]}>
                + {sample}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Confirmation Toast Pill */}
      {confirmationToast && (
        <Animated.View
          style={[
            styles.toastPill,
            {
              backgroundColor: isDark ? '#064e3b' : '#f0fdf4',
              borderColor: isDark ? '#065f46' : '#bbf7d0',
              opacity: toastFadeAnim,
            },
          ]}
        >
          <CheckCircle2 size={14} color="#16a34a" />
          <Text
            style={[
              styles.toastText,
              { color: isDark ? '#34d399' : '#15803d' },
            ]}
            numberOfLines={1}
          >
            {confirmationToast.message}
          </Text>
        </Animated.View>
      )}

      {/* Live Interactive Preview Chip */}
      {parsed && text.trim().length > 0 && (
        <View style={styles.previewContainer}>
          {/* Mode Switch Badge */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.modePill,
              parsed.type === 'expense'
                ? {
                    backgroundColor: isDark ? '#1e293b' : '#eff6ff',
                    borderColor: isDark ? '#3b82f6' : '#bfdbfe',
                  }
                : {
                    backgroundColor: isDark ? '#2a1a12' : '#fff7ed',
                    borderColor: isDark ? '#ea580c' : '#fed7aa',
                  },
            ]}
            onPress={handleToggleMode}
            accessibilityRole="button"
            accessibilityLabel="Toggle between Expense and Task mode"
          >
            {parsed.type === 'expense' ? (
              <Wallet size={12} color="#2563eb" />
            ) : (
              <CheckSquare size={12} color="#ea580c" />
            )}
            <Text
              style={[
                styles.modePillText,
                {
                  color: parsed.type === 'expense' ? '#2563eb' : '#ea580c',
                },
              ]}
            >
              {parsed.type === 'expense' ? 'Expense' : 'Task'} ⇄
            </Text>
          </TouchableOpacity>

          {/* Type-Specific Details */}
          {parsed.type === 'expense' ? (
            <>
              {/* Amount */}
              <View
                style={[
                  styles.detailPill,
                  {
                    backgroundColor: colors.cardSubtle,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.detailPillTextBold,
                    {
                      color:
                        parsed.amount > 0
                          ? colors.textPrimary
                          : '#ef4444',
                    },
                  ]}
                >
                  {parsed.amount > 0 ? formatINR(parsed.amount) : 'Enter ₹ amount'}
                </Text>
              </View>

              {/* Category */}
              <View
                style={[
                  styles.detailPill,
                  {
                    backgroundColor: colors.cardSubtle,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Tag size={11} color={colors.textSecondary} />
                <Text
                  style={[
                    styles.detailPillText,
                    { color: colors.textSecondary },
                  ]}
                >
                  {parsed.category}
                </Text>
              </View>

              {/* Payment Method */}
              <View
                style={[
                  styles.detailPill,
                  {
                    backgroundColor: colors.cardSubtle,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.detailPillText,
                    { color: colors.textSecondary },
                  ]}
                >
                  {parsed.paymentMethod}
                </Text>
              </View>
            </>
          ) : (
            <>
              {/* Due Date */}
              <View
                style={[
                  styles.detailPill,
                  {
                    backgroundColor: colors.cardSubtle,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Calendar size={11} color={colors.textSecondary} />
                <Text
                  style={[
                    styles.detailPillText,
                    { color: colors.textSecondary },
                  ]}
                >
                  {parsed.dateLabel}
                </Text>
              </View>

              {/* Priority */}
              {parsed.priority !== 'normal' && (
                <View
                  style={[
                    styles.detailPill,
                    {
                      backgroundColor:
                        parsed.priority === 'high'
                          ? isDark
                            ? '#371818'
                            : '#fef2f2'
                          : colors.cardSubtle,
                      borderColor:
                        parsed.priority === 'high' ? '#ef4444' : colors.border,
                    },
                  ]}
                >
                  <AlertTriangle
                    size={11}
                    color={parsed.priority === 'high' ? '#ef4444' : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.detailPillText,
                      {
                        color:
                          parsed.priority === 'high'
                            ? '#ef4444'
                            : colors.textSecondary,
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {parsed.priority.toUpperCase()}
                  </Text>
                </View>
              )}

              {/* Tags */}
              {parsed.tags.map((tag) => (
                <View
                  key={tag}
                  style={[
                    styles.detailPill,
                    {
                      backgroundColor: colors.cardSubtle,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tagText,
                      { color: colors.textAccent },
                    ]}
                  >
                    {tag}
                  </Text>
                </View>
              ))}

              {/* Optional Bill Amount */}
              {parsed.amount && parsed.amount > 0 && (
                <View
                  style={[
                    styles.detailPill,
                    {
                      backgroundColor: colors.cardSubtle,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.textAmount, { color: colors.textPrimary }]}>
                    {formatINR(parsed.amount)}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  inputCard: {
    borderWidth: 1.5,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 4,
  },
  clearBtn: {
    padding: 4,
  },
  submitBtn: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADIUS.full,
    paddingVertical: 5,
    paddingHorizontal: 12,
    gap: 6,
  },
  toastText: {
    fontSize: 12,
    fontWeight: '600',
  },
  previewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
    paddingTop: 2,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3.5,
    paddingHorizontal: 9,
    borderRadius: RADIUS.full,
    gap: 4,
    borderWidth: 1,
  },
  modePillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  detailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3.5,
    paddingHorizontal: 8,
    borderRadius: RADIUS.full,
    gap: 4,
    borderWidth: 1,
  },
  detailPillText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  detailPillTextBold: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  textAmount: {
    fontWeight: '700',
  },
  tagText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
