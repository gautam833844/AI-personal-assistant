import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import {
  Plus,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Bell,
  BellOff,
  Sun,
  Sunset,
  Moon,
  Clock,
  Sparkles,
} from 'lucide-react-native';
import { ReminderCard } from '../components/ReminderCard';
import { ReminderEditorModal } from '../components/ReminderEditorModal';
import { RoutineEditorModal } from '../components/RoutineEditorModal';
import { Reminder, ReminderDateCategory } from '../types/reminder';
import { DailyRoutineState, RoutineItem, RoutinePeriod } from '../types/routine';
import { getCurrentAndNextRoutine, sortRoutineItems } from '../data/sampleRoutine';
import { sendTestRoutineNotification } from '../services/notificationService';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface RemindersScreenProps {
  onBack: () => void;
  initialSection?: 'routine' | 'reminders';
  reminders: Reminder[];
  onSaveReminder: (
    reminderData: {
      title: string;
      dateCategory: ReminderDateCategory;
      dateLabel: string;
      time: string;
    },
    existingReminderId?: string
  ) => void;
  onDeleteReminder: (id: string) => void;
  onToggleCompleteReminder: (id: string) => void;
  routineState: DailyRoutineState;
  onToggleRoutineItem: (id: string) => void;
  onToggleMasterMute: () => void;
  onSaveRoutineItem: (
    itemData: Omit<RoutineItem, 'id' | 'notificationId'>,
    existingId?: string
  ) => void;
  onDeleteRoutineItem: (id: string) => void;
}

const PERIOD_META: {
  id: RoutinePeriod;
  title: string;
  Icon: typeof Sun;
  color: string;
}[] = [
  { id: 'morning', title: 'MORNING ROUTINE', Icon: Sun, color: '#f59e0b' },
  { id: 'afternoon', title: 'AFTERNOON ROUTINE', Icon: Sunset, color: '#ea580c' },
  { id: 'evening', title: 'EVENING ROUTINE', Icon: Moon, color: '#6366f1' },
];

export const RemindersScreen: React.FC<RemindersScreenProps> = ({
  onBack,
  initialSection = 'routine',
  reminders,
  onSaveReminder,
  onDeleteReminder,
  onToggleCompleteReminder,
  routineState,
  onToggleRoutineItem,
  onToggleMasterMute,
  onSaveRoutineItem,
  onDeleteRoutineItem,
}) => {
  const { colors, isDark } = useTheme();
  const [activeSection, setActiveSection] = useState<'routine' | 'reminders'>(initialSection);
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isCompletedExpanded, setIsCompletedExpanded] = useState(true);

  const [selectedRoutineItem, setSelectedRoutineItem] = useState<RoutineItem | null>(null);
  const [isRoutineModalOpen, setIsRoutineModalOpen] = useState(false);
  const [testSentMsg, setTestSentMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  const todayReminders = reminders.filter(
    (r) => r.dateCategory === 'today' && !r.completed
  );
  const upcomingReminders = reminders.filter(
    (r) => r.dateCategory === 'upcoming' && !r.completed
  );
  const completedReminders = reminders.filter((r) => r.completed);

  const sortedRoutine = useMemo(
    () => sortRoutineItems(routineState.items),
    [routineState.items]
  );

  const { current: currentRoutine } = useMemo(
    () => getCurrentAndNextRoutine(sortedRoutine, new Date()),
    [sortedRoutine]
  );

  const enabledCount = useMemo(
    () => routineState.items.filter((i) => i.enabled).length,
    [routineState.items]
  );

  const handleEditorSave = (data: {
    title: string;
    dateCategory: ReminderDateCategory;
    dateLabel: string;
    time: string;
  }) => {
    onSaveReminder(data, selectedReminder?.id);
    setSelectedReminder(null);
  };

  const handleEditorDelete = (id: string) => {
    onDeleteReminder(id);
    setSelectedReminder(null);
  };

  const handleTestNotification = async () => {
    const ok = await sendTestRoutineNotification();
    if (ok) {
      setTestSentMsg('Test alert scheduled! Notification arrives in ~2 seconds.');
      setTimeout(() => setTestSentMsg(null), 4000);
    } else {
      Alert.alert(
        'Notifications Disabled',
        'Please allow notifications for Personal Assistant in Android settings to receive alarms.'
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.backBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back to More"
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Routine & Alarms
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {activeSection === 'routine'
              ? routineState.masterMuted
                ? 'All routine alarms muted'
                : `${enabledCount}/${routineState.items.length} daily alarms active`
              : `${todayReminders.length + upcomingReminders.length} active reminders`}
          </Text>
        </View>
      </View>

      {/* Section Switcher: Daily Routine vs One-off Reminders */}
      <View style={styles.segmentWrap}>
        <View
          style={[
            styles.segmentBar,
            { backgroundColor: colors.cardSubtle, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            style={[
              styles.segmentBtn,
              activeSection === 'routine' && [
                styles.segmentBtnActive,
                { backgroundColor: colors.card },
              ],
            ]}
            onPress={() => setActiveSection('routine')}
          >
            <Clock
              size={14}
              color={activeSection === 'routine' ? colors.textAccent : colors.textTertiary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeSection === 'routine' ? colors.textPrimary : colors.textSecondary,
                  fontWeight: activeSection === 'routine' ? '700' : '500',
                },
              ]}
            >
              Daily Routine ({routineState.items.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            style={[
              styles.segmentBtn,
              activeSection === 'reminders' && [
                styles.segmentBtnActive,
                { backgroundColor: colors.card },
              ],
            ]}
            onPress={() => setActiveSection('reminders')}
          >
            <Bell
              size={14}
              color={activeSection === 'reminders' ? colors.textAccent : colors.textTertiary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeSection === 'reminders' ? colors.textPrimary : colors.textSecondary,
                  fontWeight: activeSection === 'reminders' ? '700' : '500',
                },
              ]}
            >
              Reminders ({todayReminders.length + upcomingReminders.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {activeSection === 'routine' ? (
          <>
            {/* Master Control & Test Notification Card */}
            <View
              style={[
                styles.controlCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.masterRow}>
                <View style={styles.masterLeft}>
                  <View
                    style={[
                      styles.masterIconWrap,
                      {
                        backgroundColor: routineState.masterMuted
                          ? isDark
                            ? '#371818'
                            : '#fef2f2'
                          : colors.accentSoft,
                      },
                    ]}
                  >
                    {routineState.masterMuted ? (
                      <BellOff size={18} color="#ef4444" />
                    ) : (
                      <Bell size={18} color={colors.textAccent} />
                    )}
                  </View>
                  <View style={styles.masterTextWrap}>
                    <Text style={[styles.masterTitle, { color: colors.textPrimary }]}>
                      {routineState.masterMuted ? 'Routine Alarms Muted' : 'Daily Alarms Active'}
                    </Text>
                    <Text style={[styles.masterSub, { color: colors.textSecondary }]}>
                      {routineState.masterMuted
                        ? 'Tap switch to unmute all schedules'
                        : `${enabledCount} repeating daily alerts scheduled`}
                    </Text>
                  </View>
                </View>

                <Switch
                  value={!routineState.masterMuted}
                  onValueChange={onToggleMasterMute}
                  trackColor={{ false: colors.border, true: colors.textAccent }}
                  thumbColor="#ffffff"
                />
              </View>

              <View style={[styles.controlDivider, { backgroundColor: colors.borderSubtle }]} />

              <View style={styles.testRow}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={[
                    styles.testBtn,
                    {
                      backgroundColor: colors.cardSubtle,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={handleTestNotification}
                >
                  <Sparkles size={14} color={colors.textAccent} />
                  <Text style={[styles.testBtnText, { color: colors.textAccent }]}>
                    Test Notification
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.75}
                  style={[styles.addRoutineInlineBtn, { backgroundColor: colors.textAccent }]}
                  onPress={() => {
                    setSelectedRoutineItem(null);
                    setIsRoutineModalOpen(true);
                  }}
                >
                  <Plus size={14} color="#ffffff" />
                  <Text style={styles.addRoutineInlineText}>Add Block</Text>
                </TouchableOpacity>
              </View>

              {testSentMsg ? (
                <Text style={styles.testSentFeedback}>{testSentMsg}</Text>
              ) : null}
            </View>

            {/* Morning, Afternoon, Evening Sections */}
            {PERIOD_META.map(({ id, title, Icon, color }) => {
              const periodItems = sortedRoutine.filter((item) => item.period === id);
              return (
                <View key={id} style={styles.section}>
                  <View style={styles.periodHeaderRow}>
                    <View style={styles.periodTitleWrap}>
                      <Icon size={15} color={color} />
                      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                        {title}
                      </Text>
                    </View>
                    <Text style={[styles.periodCount, { color: colors.textTertiary }]}>
                      {periodItems.filter((i) => i.enabled).length}/{periodItems.length} on
                    </Text>
                  </View>

                  {periodItems.length === 0 ? (
                    <View
                      style={[
                        styles.emptyCard,
                        { backgroundColor: colors.card, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                        No blocks in {id}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.reminderList}>
                      {periodItems.map((item) => {
                        const isNow = currentRoutine?.id === item.id;
                        return (
                          <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.75}
                            style={[
                              styles.routineCard,
                              {
                                backgroundColor: colors.card,
                                borderColor: isNow ? colors.textAccent : colors.border,
                                opacity: routineState.masterMuted || !item.enabled ? 0.65 : 1,
                              },
                            ]}
                            onPress={() => {
                              setSelectedRoutineItem(item);
                              setIsRoutineModalOpen(true);
                            }}
                          >
                            <View style={styles.routineInfo}>
                              <View style={styles.routineTopMeta}>
                                <Text style={[styles.routineTime, { color: color }]}>
                                  {item.timeRangeLabel}
                                </Text>
                                {isNow && (
                                  <View
                                    style={[
                                      styles.nowPill,
                                      { backgroundColor: colors.accentSoft },
                                    ]}
                                  >
                                    <Text
                                      style={[styles.nowPillText, { color: colors.textAccent }]}
                                    >
                                      NOW
                                    </Text>
                                  </View>
                                )}
                              </View>
                              <Text
                                style={[styles.routineTitle, { color: colors.textPrimary }]}
                                numberOfLines={1}
                              >
                                {item.title}
                              </Text>
                            </View>

                            <Switch
                              value={item.enabled}
                              onValueChange={() => onToggleRoutineItem(item.id)}
                              trackColor={{ false: colors.border, true: colors.textAccent }}
                              thumbColor="#ffffff"
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}
          </>
        ) : (
          <>
            {/* TODAY Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                TODAY
              </Text>
              {todayReminders.length > 0 ? (
                <View style={styles.reminderList}>
                  {todayReminders.map((reminder) => (
                    <ReminderCard
                      key={reminder.id}
                      reminder={reminder}
                      onToggleComplete={onToggleCompleteReminder}
                      onPress={() => {
                        setSelectedReminder(reminder);
                        setIsEditorOpen(true);
                      }}
                    />
                  ))}
                </View>
              ) : (
                <View
                  style={[
                    styles.emptyCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                    No reminders for today
                  </Text>
                </View>
              )}
            </View>

            {/* UPCOMING Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                UPCOMING
              </Text>
              {upcomingReminders.length > 0 ? (
                <View style={styles.reminderList}>
                  {upcomingReminders.map((reminder) => (
                    <ReminderCard
                      key={reminder.id}
                      reminder={reminder}
                      onToggleComplete={onToggleCompleteReminder}
                      onPress={() => {
                        setSelectedReminder(reminder);
                        setIsEditorOpen(true);
                      }}
                    />
                  ))}
                </View>
              ) : (
                <View
                  style={[
                    styles.emptyCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                    No upcoming reminders
                  </Text>
                </View>
              )}
            </View>

            {/* COMPLETED Section */}
            {completedReminders.length > 0 ? (
              <View style={styles.section}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.completedHeader}
                  onPress={() => setIsCompletedExpanded((prev) => !prev)}
                >
                  <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                    COMPLETED ({completedReminders.length})
                  </Text>
                  {isCompletedExpanded ? (
                    <ChevronUp size={16} color={colors.textSecondary} />
                  ) : (
                    <ChevronDown size={16} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>

                {isCompletedExpanded && (
                  <View style={styles.reminderList}>
                    {completedReminders.map((reminder) => (
                      <ReminderCard
                        key={reminder.id}
                        reminder={reminder}
                        onToggleComplete={onToggleCompleteReminder}
                        onPress={() => {
                          setSelectedReminder(reminder);
                          setIsEditorOpen(true);
                        }}
                      />
                    ))}
                  </View>
                )}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      {/* Floating Action Button (+) */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.fab,
          { backgroundColor: colors.textAccent, shadowColor: colors.textAccent },
        ]}
        onPress={() => {
          if (activeSection === 'routine') {
            setSelectedRoutineItem(null);
            setIsRoutineModalOpen(true);
          } else {
            setSelectedReminder(null);
            setIsEditorOpen(true);
          }
        }}
        accessibilityRole="button"
        accessibilityLabel={
          activeSection === 'routine' ? 'Add routine block' : 'Create new reminder'
        }
      >
        <Plus size={24} color="#ffffff" strokeWidth={2.5} />
      </TouchableOpacity>

      {/* Reminder Editor Modal */}
      <ReminderEditorModal
        visible={isEditorOpen}
        initialReminder={selectedReminder}
        onClose={() => {
          setIsEditorOpen(false);
          setSelectedReminder(null);
        }}
        onSave={handleEditorSave}
        onDelete={handleEditorDelete}
      />

      {/* Routine Editor Modal */}
      <RoutineEditorModal
        visible={isRoutineModalOpen}
        initialItem={selectedRoutineItem}
        onClose={() => {
          setIsRoutineModalOpen(false);
          setSelectedRoutineItem(null);
        }}
        onSave={(data) => {
          onSaveRoutineItem(data, selectedRoutineItem?.id);
          setSelectedRoutineItem(null);
        }}
        onDelete={(id) => {
          onDeleteRoutineItem(id);
          setSelectedRoutineItem(null);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
    gap: SPACING.md,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  segmentWrap: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  segmentBar: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: RADIUS.md - 2,
    gap: 6,
  },
  segmentBtnActive: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 12.5,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 110,
    gap: SPACING.lg + 2,
  },
  controlCard: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.md + 2,
    gap: SPACING.sm + 2,
  },
  masterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  masterLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  masterIconWrap: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  masterTextWrap: {
    flex: 1,
    gap: 2,
  },
  masterTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  masterSub: {
    fontSize: 12,
  },
  controlDivider: {
    height: 1,
  },
  testRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  testBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 6,
  },
  testBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  addRoutineInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    gap: 5,
  },
  addRoutineInlineText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  testSentFeedback: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10b981',
    textAlign: 'center',
  },
  section: {
    gap: SPACING.sm,
  },
  periodHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  periodTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  periodCount: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  reminderList: {
    gap: SPACING.sm,
  },
  routineCard: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  routineInfo: {
    flex: 1,
    gap: 3,
  },
  routineTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  routineTime: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  nowPill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: RADIUS.full,
  },
  nowPillText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  routineTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13.5,
  },
  fab: {
    position: 'absolute',
    right: SPACING.xl,
    bottom: 84,
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
});
