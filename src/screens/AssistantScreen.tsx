import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {
  ArrowLeft,
  Send,
  Mic,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  CheckSquare,
  FileText,
  Target,
  Bell,
  BookOpen,
  MapPin,
  Trash2,
  Edit3,
} from 'lucide-react-native';
import { AssistantMessage } from '../types/assistant';
import { CommandResult } from '../types/command';
import { Task } from '../types/task';
import { Plan } from '../types/plan';
import { Note } from '../types/note';
import { Reminder, ReminderDateCategory } from '../types/reminder';
import { Profile } from '../types/profile';
import { sendAssistantMessage, checkBackendHealth } from '../services/apiAssistantService';
import { API_CONFIG } from '../config/api';
import { SAMPLE_EVENTS } from '../data/sampleSchedule';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AssistantScreenProps {
  onBack: () => void;
  initialQuery?: string;
  tasks: Task[];
  plans: Plan[];
  notes: Note[];
  reminders: Reminder[];
  profile?: Profile;
  onAddTask: (newTaskData: Omit<Task, 'id' | 'completed'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSaveNote: (
    noteData: { title: string; content: string; pinned: boolean },
    existingNoteId?: string
  ) => void;
  onDeleteNote: (id: string) => void;
  onSavePlan: (
    planData: { name: string; targetDate: string; description?: string },
    editingPlanId?: string
  ) => void;
  onToggleCompletePlan: (id: string) => void;
  onSaveReminder: (
    reminderData: {
      title: string;
      dateCategory: ReminderDateCategory;
      dateLabel: string;
      time: string;
    },
    existingReminderId?: string
  ) => void;
  onToggleCompleteReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

export const AssistantScreen: React.FC<AssistantScreenProps> = ({
  onBack,
  initialQuery,
  tasks,
  plans,
  notes,
  reminders,
  profile,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSaveNote,
  onDeleteNote,
  onSavePlan,
  onToggleCompletePlan,
  onSaveReminder,
  onToggleCompleteReminder,
  onDeleteReminder,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const assistantName = profile?.preferences?.assistantName || 'Atlas';
  const userName = profile?.preferredName || profile?.name || 'Gautam';

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  const [backendError, setBackendError] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome_1',
      role: 'assistant',
      content: `Hi ${userName} 👋 I'm ${assistantName}. How can I help you today?`,
      createdAt: 'Just now',
    },
  ]);

  const scrollViewRef = useRef<any>(null);
  const initialProcessedRef = useRef(false);

  const testBackendReachability = async () => {
    setBackendStatus('checking');
    const result = await checkBackendHealth();
    if (result.ok) {
      setBackendStatus('connected');
      setBackendError(null);
    } else {
      setBackendStatus('offline');
      setBackendError(result.error || 'Cannot reach server');
    }
  };

  useEffect(() => {
    testBackendReachability();
  }, []);

  const formatTimestamp = () => {
    return new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleSend = async (textToSend?: string) => {
    const rawQuery = textToSend !== undefined ? textToSend : input;
    const query = rawQuery.trim();
    if (!query || isLoading) return;

    const userMsg: AssistantMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: query,
      createdAt: formatTimestamp(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

      const commandResult: CommandResult = await sendAssistantMessage(
        query,
        history,
        {
          userName,
          assistantName,
          tasks,
          plans,
          notes,
          reminders,
          profile,
          schedule: SAMPLE_EVENTS,
        }
      );

      const assistantMsg: AssistantMessage = {
        id: `msg_a_${Date.now() + 1}`,
        role: 'assistant',
        content: commandResult.response,
        createdAt: formatTimestamp(),
        actionResult: commandResult,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const fallbackMsg: AssistantMessage = {
        id: `msg_a_err_${Date.now() + 1}`,
        role: 'assistant',
        content: `I'm here to help! Let me know what you need with your tasks, notes, plans, or schedule.`,
        createdAt: formatTimestamp(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle initial query if passed from Home screen
  useEffect(() => {
    if (initialQuery && initialQuery.trim() && !initialProcessedRef.current) {
      initialProcessedRef.current = true;
      handleSend(initialQuery);
    }
  }, [initialQuery]);

  // Auto-scroll on new message or loading state change
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  // Action Confirmation Handlers
  const handleConfirmAction = (messageId: string, result: CommandResult) => {
    const { action, payload } = result;

    if (action === 'create_task') {
      onAddTask({
        title: payload.title || 'New Task',
        time: payload.time || '05:00 PM',
        dateCategory: payload.dateCategory || 'today',
        dateLabel: payload.dateLabel || 'Today',
        priority: payload.priority || 'normal',
      });
    } else if (action === 'update_task') {
      const targetId = payload.taskId || payload.id;
      if (targetId) {
        // If task exists, we can re-add with updated properties or toggle
        onAddTask({
          title: payload.title || 'Updated Task',
          time: payload.time || '05:00 PM',
          dateCategory: payload.dateCategory || 'today',
          dateLabel: payload.dateLabel || 'Today',
          priority: payload.priority || 'normal',
        });
        onDeleteTask(targetId);
      }
    } else if (action === 'complete_task') {
      const targetId = payload.taskId || payload.id;
      if (targetId) {
        onToggleTask(targetId);
      }
    } else if (action === 'delete_task') {
      const targetId = payload.taskId || payload.id;
      if (targetId) {
        onDeleteTask(targetId);
      }
    } else if (action === 'create_note') {
      onSaveNote({
        title: payload.title || 'Quick Note',
        content: payload.content || '',
        pinned: Boolean(payload.pinned),
      });
    } else if (action === 'update_note') {
      const targetId = payload.noteId || payload.id;
      onSaveNote(
        {
          title: payload.title || 'Updated Note',
          content: payload.content || '',
          pinned: Boolean(payload.pinned),
        },
        targetId
      );
    } else if (action === 'delete_note') {
      const targetId = payload.noteId || payload.id;
      if (targetId) {
        onDeleteNote(targetId);
      }
    } else if (action === 'create_plan') {
      onSavePlan({
        name: payload.name || 'New Plan',
        targetDate: payload.targetDate || 'Next Month',
        description: payload.description,
      });
    } else if (action === 'update_plan') {
      const targetId = payload.planId || payload.id;
      onSavePlan(
        {
          name: payload.name || 'Updated Plan',
          targetDate: payload.targetDate || 'Next Month',
          description: payload.description,
        },
        targetId
      );
    } else if (action === 'complete_plan') {
      const targetId = payload.planId || payload.id;
      if (targetId) {
        onToggleCompletePlan(targetId);
      }
    } else if (action === 'create_reminder') {
      onSaveReminder({
        title: payload.title || 'Reminder',
        dateCategory: payload.dateCategory || 'today',
        dateLabel: payload.dateLabel || 'Today',
        time: payload.time || '04:00 PM',
      });
    } else if (action === 'update_reminder') {
      const targetId = payload.reminderId || payload.id;
      onSaveReminder(
        {
          title: payload.title || 'Updated Reminder',
          dateCategory: payload.dateCategory || 'today',
          dateLabel: payload.dateLabel || 'Today',
          time: payload.time || '04:00 PM',
        },
        targetId
      );
    } else if (action === 'complete_reminder') {
      const targetId = payload.reminderId || payload.id;
      if (targetId) {
        onToggleCompleteReminder(targetId);
      }
    } else if (action === 'delete_reminder') {
      const targetId = payload.reminderId || payload.id;
      if (targetId) {
        onDeleteReminder(targetId);
      }
    }

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              isConfirmed: true,
            }
          : msg
      )
    );

    // Follow-up confirmation message
    const feedbackMsg: AssistantMessage = {
      id: `msg_a_conf_${Date.now()}`,
      role: 'assistant',
      content: `Done! I've executed that action for you.`,
      createdAt: formatTimestamp(),
    };
    setMessages((prev) => [...prev, feedbackMsg]);
  };

  const handleCancelAction = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              isCancelled: true,
            }
          : msg
      )
    );

    const cancelFeedbackMsg: AssistantMessage = {
      id: `msg_a_canc_${Date.now()}`,
      role: 'assistant',
      content: `Cancelled. Let me know if you need anything else!`,
      createdAt: formatTimestamp(),
    };
    setMessages((prev) => [...prev, cancelFeedbackMsg]);
  };

  const getConfirmButtonText = (action?: string) => {
    switch (action) {
      case 'create_task':
        return 'Add Task';
      case 'update_task':
        return 'Update Task';
      case 'complete_task':
        return 'Mark Done';
      case 'delete_task':
        return 'Delete Task';
      case 'create_note':
        return 'Create Note';
      case 'update_note':
        return 'Update Note';
      case 'delete_note':
        return 'Delete Note';
      case 'create_plan':
        return 'Create Plan';
      case 'update_plan':
        return 'Update Plan';
      case 'complete_plan':
        return 'Mark Completed';
      case 'create_reminder':
        return 'Create Reminder';
      case 'update_reminder':
        return 'Update Reminder';
      case 'complete_reminder':
        return 'Mark Done';
      case 'delete_reminder':
        return 'Delete Reminder';
      default:
        return 'Confirm';
    }
  };

  const isDestructiveAction = (action?: string) => {
    return action?.startsWith('delete_');
  };

  // Render Read-Only Data Cards inside message bubble
  const renderReadonlyData = (
    action: string,
    payload?: Record<string, any>
  ) => {
    if (action === 'show_next_class') {
      const nextClass = SAMPLE_EVENTS.find((e) => e.type === 'class') || SAMPLE_EVENTS[0];
      if (!nextClass) return null;
      return (
        <View style={[styles.highlightCard, { backgroundColor: colors.accentSoft, borderColor: colors.border }]}>
          <View style={[styles.highlightIcon, { backgroundColor: colors.card }]}>
            <BookOpen size={18} color={colors.textAccent} />
          </View>
          <View style={styles.highlightContent}>
            <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>{nextClass.title}</Text>
            <View style={styles.highlightMetaRow}>
              <Clock size={12} color={colors.textSecondary} />
              <Text style={[styles.highlightMeta, { color: colors.textSecondary }]}>{nextClass.time}</Text>
              <Text style={[styles.highlightDot, { color: colors.textTertiary }]}>•</Text>
              <MapPin size={12} color={colors.textSecondary} />
              <Text style={[styles.highlightMeta, { color: colors.textSecondary }]}>{nextClass.location}</Text>
            </View>
          </View>
        </View>
      );
    }

    if (action === 'list_tasks' || action === 'get_tasks') {
      const active = tasks.filter((t) => !t.completed);
      if (active.length === 0) {
        return (
          <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
            <Text style={[styles.dataEmptyText, { color: colors.textTertiary }]}>No pending tasks right now.</Text>
          </View>
        );
      }
      return (
        <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
          {active.slice(0, 5).map((t) => (
            <View key={t.id} style={styles.dataItemRow}>
              <CheckSquare size={14} color={colors.textAccent} />
              <Text style={[styles.dataItemText, { color: colors.textPrimary }]} numberOfLines={1}>
                {t.title}
              </Text>
              <Text style={[styles.dataItemMeta, { color: colors.textSecondary }]}>{t.time}</Text>
            </View>
          ))}
          {active.length > 5 && (
            <Text style={[styles.dataMoreText, { color: colors.textAccent }]}>+{active.length - 5} more tasks</Text>
          )}
        </View>
      );
    }

    if (action === 'list_notes' || action === 'get_notes') {
      if (notes.length === 0) {
        return (
          <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
            <Text style={[styles.dataEmptyText, { color: colors.textTertiary }]}>No notes found.</Text>
          </View>
        );
      }
      return (
        <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
          {notes.slice(0, 4).map((n) => (
            <View key={n.id} style={styles.dataItemRow}>
              <FileText size={14} color={colors.textAccent} />
              <Text style={[styles.dataItemText, { color: colors.textPrimary }]} numberOfLines={1}>
                {n.title}
              </Text>
              <Text style={[styles.dataItemMeta, { color: colors.textSecondary }]}>{n.updatedAt}</Text>
            </View>
          ))}
        </View>
      );
    }

    if (action === 'list_plans' || action === 'get_plans') {
      const activePlans = plans.filter((p) => !p.completed);
      if (activePlans.length === 0) {
        return (
          <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
            <Text style={[styles.dataEmptyText, { color: colors.textTertiary }]}>No active plans found.</Text>
          </View>
        );
      }
      return (
        <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
          {activePlans.slice(0, 4).map((p) => (
            <View key={p.id} style={styles.dataItemRow}>
              <Target size={14} color="#9333ea" />
              <Text style={[styles.dataItemText, { color: colors.textPrimary }]} numberOfLines={1}>
                {p.name}
              </Text>
              <Text style={[styles.dataItemMeta, { color: colors.textSecondary }]}>{p.targetDate}</Text>
            </View>
          ))}
        </View>
      );
    }

    if (action === 'list_reminders' || action === 'get_reminders') {
      const activeReminders = reminders.filter((r) => !r.completed);
      if (activeReminders.length === 0) {
        return (
          <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
            <Text style={[styles.dataEmptyText, { color: colors.textTertiary }]}>No active reminders.</Text>
          </View>
        );
      }
      return (
        <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
          {activeReminders.slice(0, 4).map((r) => (
            <View key={r.id} style={styles.dataItemRow}>
              <Bell size={14} color="#ea580c" />
              <Text style={[styles.dataItemText, { color: colors.textPrimary }]} numberOfLines={1}>
                {r.title}
              </Text>
              <Text style={[styles.dataItemMeta, { color: colors.textSecondary }]}>{r.time}</Text>
            </View>
          ))}
        </View>
      );
    }

    if (action === 'show_schedule' || action === 'get_schedule' || action === 'show_tomorrow') {
      const rawDay = (payload?.day as string | undefined)?.trim();
      const targetDay = rawDay ? rawDay.toLowerCase() : undefined;

      const eventsForDisplay = targetDay
        ? SAMPLE_EVENTS.filter(
            (e) =>
              e.days?.some((d) => d.toLowerCase() === targetDay) ||
              e.day?.toLowerCase() === targetDay
          )
        : SAMPLE_EVENTS;

      if (eventsForDisplay.length === 0) {
        return (
          <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
            <Text style={[styles.dataEmptyText, { color: colors.textTertiary }]}>
              No classes or events scheduled for {rawDay || 'this day'}.
            </Text>
          </View>
        );
      }

      return (
        <View style={[styles.dataPreviewBox, { backgroundColor: colors.cardSubtle, borderColor: colors.border }]}>
          {eventsForDisplay.map((event) => (
            <View key={event.id} style={styles.dataItemRow}>
              <BookOpen size={14} color={colors.textAccent} />
              <Text style={[styles.dataItemText, { color: colors.textPrimary }]} numberOfLines={1}>
                {event.title}
              </Text>
              <Text style={[styles.dataItemMeta, { color: colors.textSecondary }]}>{event.time}</Text>
            </View>
          ))}
        </View>
      );
    }

    return null;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.bgApp }]}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.borderSubtle },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.backBtn,
            { backgroundColor: colors.cardSubtle, borderColor: colors.border },
          ]}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={[styles.avatarWrap, { backgroundColor: colors.textAccent }]}>
          <Sparkles size={18} color="#ffffff" />
        </View>

        <View style={styles.headerTitleWrap}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{assistantName}</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Personal Assistant</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.statusPill,
            backendStatus === 'connected'
              ? {
                  backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ecfdf5',
                  borderColor: isDark ? '#065f46' : '#a7f3d0',
                }
              : backendStatus === 'checking'
              ? {
                  backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#eff6ff',
                  borderColor: isDark ? '#1e40af' : '#bfdbfe',
                }
              : {
                  backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#fef2f2',
                  borderColor: isDark ? '#7f1d1d' : '#fecaca',
                },
          ]}
          onPress={testBackendReachability}
          accessibilityRole="button"
          accessibilityLabel="Test Backend Connection"
        >
          <View
            style={[
              styles.statusDot,
              backendStatus === 'connected'
                ? styles.statusDotOnline
                : backendStatus === 'checking'
                ? styles.statusDotChecking
                : styles.statusDotOffline,
            ]}
          />
          <Text
            style={[
              styles.statusPillText,
              backendStatus === 'connected'
                ? { color: isDark ? '#34d399' : '#047857' }
                : backendStatus === 'checking'
                ? { color: isDark ? '#60a5fa' : '#1d4ed8' }
                : { color: isDark ? '#f87171' : '#b91c1c' },
            ]}
          >
            {backendStatus === 'connected'
              ? 'Online'
              : backendStatus === 'checking'
              ? 'Checking...'
              : 'Offline Mode'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conversation Area */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.chatScroll}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const actionResult = msg.actionResult;
          const requiresConfirmation = actionResult?.requiresConfirmation;
          const destructive = isDestructiveAction(actionResult?.action);

          return (
            <View
              key={msg.id}
              style={[
                styles.messageRow,
                isUser ? styles.messageRowUser : styles.messageRowAssistant,
              ]}
            >
              {!isUser && (
                <View
                  style={[
                    styles.assistantBubbleAvatar,
                    {
                      backgroundColor: isDark ? '#2e1065' : '#faf5ff',
                      borderColor: isDark ? '#6b21a8' : '#e9d5ff',
                    },
                  ]}
                >
                  <Sparkles size={13} color={isDark ? '#c084fc' : '#9333ea'} />
                </View>
              )}

              <View
                style={[
                  styles.bubble,
                  isUser
                    ? [styles.userBubble, { backgroundColor: colors.textAccent }]
                    : [
                        styles.assistantBubble,
                        { backgroundColor: colors.card, borderColor: colors.border },
                      ],
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    isUser
                      ? styles.userMessageText
                      : [styles.assistantMessageText, { color: colors.textPrimary }],
                  ]}
                >
                  {msg.content}
                </Text>

                {/* Structured Confirmation Card */}
                {requiresConfirmation && (
                  <View
                    style={[
                      styles.confirmationCard,
                      { backgroundColor: colors.cardSubtle, borderColor: colors.border },
                    ]}
                  >
                    {msg.isConfirmed ? (
                      <View style={styles.statusRow}>
                        <CheckCircle2 size={16} color="#059669" />
                        <Text style={styles.statusTextConfirmed}>
                          Action Executed & Saved
                        </Text>
                      </View>
                    ) : msg.isCancelled ? (
                      <View style={styles.statusRow}>
                        <XCircle size={16} color="#e11d48" />
                        <Text style={styles.statusTextCancelled}>
                          Action Cancelled
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.confirmActionRow}>
                        <TouchableOpacity
                          activeOpacity={0.7}
                          style={[
                            styles.cancelActionBtn,
                            { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                          ]}
                          onPress={() => handleCancelAction(msg.id)}
                        >
                          <Text style={[styles.cancelActionBtnText, { color: colors.textSecondary }]}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.75}
                          style={[
                            styles.confirmActionBtn,
                            { backgroundColor: colors.textAccent },
                            destructive && styles.confirmActionBtnDestructive,
                          ]}
                          onPress={() => handleConfirmAction(msg.id, actionResult!)}
                        >
                          {destructive && <Trash2 size={13} color="#ffffff" style={{ marginRight: 4 }} />}
                          <Text style={styles.confirmActionBtnText}>
                            {getConfirmButtonText(actionResult?.action)}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}

                {/* Read-only Data Preview */}
                {!isUser &&
                  actionResult &&
                  !requiresConfirmation &&
                  renderReadonlyData(actionResult.action, actionResult.payload)}

                <Text
                  style={[
                    styles.timestamp,
                    isUser
                      ? styles.userTimestamp
                      : [styles.assistantTimestamp, { color: colors.textTertiary }],
                  ]}
                >
                  {msg.createdAt}
                </Text>
              </View>
            </View>
          );
        })}

        {/* Typing / Thinking Indicator */}
        {isLoading && (
          <View style={[styles.messageRow, styles.messageRowAssistant]}>
            <View
              style={[
                styles.assistantBubbleAvatar,
                {
                  backgroundColor: isDark ? '#2e1065' : '#faf5ff',
                  borderColor: isDark ? '#6b21a8' : '#e9d5ff',
                },
              ]}
            >
              <Sparkles size={13} color={isDark ? '#c084fc' : '#9333ea'} />
            </View>
            <View
              style={[
                styles.bubble,
                styles.assistantBubble,
                styles.loadingBubble,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <ActivityIndicator size="small" color={colors.textAccent} />
              <Text style={[styles.loadingBubbleText, { color: colors.textSecondary }]}>
                {assistantName} is thinking...
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Input Area */}
      <View
        style={[
          styles.inputBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.borderSubtle,
            paddingBottom: Math.max(insets.bottom, SPACING.sm + 2),
          },
        ]}
      >
        <View
          style={[
            styles.inputWrap,
            { backgroundColor: colors.cardSubtle, borderColor: colors.border },
          ]}
        >
          <TextInput
            style={[styles.textInput, { color: colors.textPrimary }]}
            placeholder="What do you need?"
            placeholderTextColor={colors.textTertiary}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => handleSend()}
            returnKeyType="send"
            editable={!isLoading}
          />

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.micBtn}
            accessibilityRole="button"
            accessibilityLabel="Voice input (UI only)"
          >
            <Mic size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.75}
          style={[
            styles.sendBtn,
            { backgroundColor: colors.textAccent, shadowColor: colors.textAccent },
            (!input.trim() || isLoading) && styles.sendBtnDisabled,
          ]}
          onPress={() => handleSend()}
          disabled={!input.trim() || isLoading}
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          <Send size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.md,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarWrap: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    gap: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowAssistant: {
    justifyContent: 'flex-start',
  },
  assistantBubbleAvatar: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  bubble: {
    maxWidth: '84%',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.md,
    gap: 6,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    borderWidth: 1,
    borderBottomLeftRadius: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: SPACING.sm + 4,
  },
  loadingBubbleText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  messageText: {
    fontSize: 14.5,
    lineHeight: 21,
  },
  userMessageText: {
    color: '#ffffff',
    fontWeight: '500',
  },
  assistantMessageText: {
    fontWeight: '400',
  },
  timestamp: {
    fontSize: 10.5,
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.75)',
  },
  assistantTimestamp: {},
  confirmationCard: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: 4,
    gap: 8,
  },
  confirmActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  cancelActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
  },
  cancelActionBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  confirmActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
  },
  confirmActionBtnDestructive: {
    backgroundColor: '#e11d48',
  },
  confirmActionBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  statusTextConfirmed: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#059669',
  },
  statusTextCancelled: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#e11d48',
  },
  highlightCard: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    borderWidth: 1,
  },
  highlightIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  highlightContent: {
    flex: 1,
    gap: 2,
  },
  highlightTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  highlightMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  highlightMeta: {
    fontSize: 12,
  },
  highlightDot: {
    fontSize: 12,
  },
  dataPreviewBox: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    gap: 6,
    marginTop: 4,
  },
  dataItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 3,
  },
  dataItemText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  dataItemMeta: {
    fontSize: 11.5,
  },
  dataEmptyText: {
    fontSize: 12.5,
    fontStyle: 'italic',
  },
  dataMoreText: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm + 2,
    gap: SPACING.sm,
    borderTopWidth: 1,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    gap: 6,
  },
  textInput: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 6,
  },
  micBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusDotOnline: {
    backgroundColor: '#10b981',
  },
  statusDotChecking: {
    backgroundColor: '#3b82f6',
  },
  statusDotOffline: {
    backgroundColor: '#ef4444',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
