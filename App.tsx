import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, Linking, AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { FinanceScreen } from './src/screens/FinanceScreen';
import { TasksScreen } from './src/screens/TasksScreen';
import { PlansScreen } from './src/screens/PlansScreen';
import { MoreScreen } from './src/screens/MoreScreen';
import { LifeHubScreen } from './src/screens/LifeHubScreen';
import { WhiteboardScreen } from './src/screens/WhiteboardScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { NotesScreen } from './src/screens/NotesScreen';
import { RemindersScreen } from './src/screens/RemindersScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { AssistantScreen } from './src/screens/AssistantScreen';
import { AddExpenseModal } from './src/components/AddExpenseModal';
import { AddTaskModal } from './src/components/AddTaskModal';
import { BottomNavigation, type NavTab } from './src/components/BottomNavigation';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { Task } from './src/types/task';
import { Plan } from './src/types/plan';
import { Note } from './src/types/note';
import { Reminder, ReminderDateCategory } from './src/types/reminder';
import { Profile } from './src/types/profile';
import { Expense, BudgetConfig } from './src/types/expense';
import { SavingsJar } from './src/types/savings';
import { Habit } from './src/types/habit';
import { DailyRoutineState, RoutineItem } from './src/types/routine';
import { INITIAL_SAMPLE_PROFILE } from './src/data/sampleProfile';
import { INITIAL_SAMPLE_BUDGET } from './src/data/sampleExpenses';
import { INITIAL_DAILY_ROUTINE, sortRoutineItems } from './src/data/sampleRoutine';
import {
  loadTasks,
  saveTasks,
  loadPlans,
  savePlans,
  loadNotes,
  saveNotes,
  loadReminders,
  saveReminders,
  loadProfile,
  saveProfile,
  loadExpenses,
  saveExpenses,
  loadBudget,
  saveBudget,
  loadSavingsJars,
  saveSavingsJars,
  loadHabits,
  saveHabits,
  loadScratchpad,
  saveScratchpad,
  loadDailyRoutine,
  saveDailyRoutine,
} from './src/services/storageService';
import {
  initNotifications,
  scheduleReminderNotification,
  cancelReminderNotification,
  syncRoutineNotifications,
} from './src/services/notificationService';
import { refreshAllWidgets } from './src/widgets/widgetUpdater';
import { SPACING } from './src/constants/theme';
import { getLocalDateString, getLocalMonthString } from './src/utils/dateUtils';

function MainApp() {
  const { colors, isDark } = useTheme();

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [moreSubScreen, setMoreSubScreen] = useState<
    'menu' | 'notes' | 'reminders' | 'profile' | 'settings' | 'lifehub' | 'whiteboard' | 'calendar' | 'plans'
  >('menu');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [assistantInitialQuery, setAssistantInitialQuery] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isQuickExpenseModalOpen, setIsQuickExpenseModalOpen] = useState(false);
  const [isQuickTaskModalOpen, setIsQuickTaskModalOpen] = useState(false);
  const [remindersSection, setRemindersSection] = useState<'routine' | 'reminders'>('routine');

  // App-level state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [profile, setProfile] = useState<Profile>(INITIAL_SAMPLE_PROFILE);

  // Finance & Life Hub & Routine state
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budget, setBudget] = useState<BudgetConfig>(INITIAL_SAMPLE_BUDGET);
  const [savingsJars, setSavingsJars] = useState<SavingsJar[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [scratchpad, setScratchpad] = useState<string>('');
  const [routineState, setRoutineState] = useState<DailyRoutineState>(INITIAL_DAILY_ROUTINE);

  // Reload all data from storage
  const loadAllData = useCallback(async () => {
    try {
      const [
        savedTasks,
        savedPlans,
        savedNotes,
        savedReminders,
        savedProfile,
        savedExpenses,
        savedBudget,
        savedSavings,
        savedHabits,
        savedScratchpad,
        savedRoutine,
      ] = await Promise.all([
        loadTasks(),
        loadPlans(),
        loadNotes(),
        loadReminders(),
        loadProfile(),
        loadExpenses(),
        loadBudget(),
        loadSavingsJars(),
        loadHabits(),
        loadScratchpad(),
        loadDailyRoutine(),
      ]);

      setTasks(savedTasks);
      setPlans(savedPlans);
      setNotes(savedNotes);
      setReminders(savedReminders);
      setProfile(savedProfile);
      setExpenses(savedExpenses);
      setBudget(savedBudget);
      setSavingsJars(savedSavings);
      setHabits(savedHabits);
      setScratchpad(savedScratchpad);
      setRoutineState(savedRoutine);

      // Sync repeating daily routine alarms and live Android widgets
      syncRoutineNotifications(savedRoutine)
        .then((synced) => {
          setRoutineState(synced);
          saveDailyRoutine(synced);
        })
        .catch(() => {});
      void refreshAllWidgets();
    } catch (error) {
      console.warn('[App] Error during data loading:', error);
    }
  }, []);

  // Startup initialization
  useEffect(() => {
    let isMounted = true;

    async function initializeAppStorage() {
      try {
        initNotifications().catch((err) => {
          console.warn('[App] Failed to initialize notifications:', err);
        });

        await loadAllData();

        if (isMounted) {
          setIsLoading(false);
        }
      } catch (error) {
        console.warn('[App] Error during startup:', error);
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initializeAppStorage();

    return () => {
      isMounted = false;
    };
  }, [loadAllData]);

  // Handle widget deep links & foreground widget sync
  useEffect(() => {
    const handleDeepLink = (url?: string | null) => {
      if (!url) return;
      const normalized = url.toLowerCase();
      if (normalized.includes('add-expense')) {
        setIsAssistantOpen(false);
        setActiveTab('home');
        setIsQuickExpenseModalOpen(true);
      } else if (normalized.includes('add-task')) {
        setIsAssistantOpen(false);
        setActiveTab('home');
        setIsQuickTaskModalOpen(true);
      } else if (normalized.includes('routine')) {
        setIsAssistantOpen(false);
        setActiveTab('more');
        setRemindersSection('routine');
        setMoreSubScreen('reminders');
      } else if (normalized.includes('home')) {
        setIsAssistantOpen(false);
        setActiveTab('home');
      }
    };

    Linking.getInitialURL().then(handleDeepLink).catch(() => {});
    const urlSub = Linking.addEventListener('url', ({ url }) => handleDeepLink(url));
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refreshAllWidgets();
      }
    });

    return () => {
      urlSub.remove();
      appStateSub.remove();
    };
  }, []);

  // Tab & screen navigation
  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    setIsAssistantOpen(false);
    if (tab !== 'more') {
      setMoreSubScreen('menu');
    }
  };

  const handleOpenAssistant = (initialQuery?: string) => {
    setAssistantInitialQuery(initialQuery);
    setIsAssistantOpen(true);
  };

  const handleCloseAssistant = () => {
    setIsAssistantOpen(false);
    setAssistantInitialQuery(undefined);
  };

  // --- Financial Calculations ---
  const todayStr = getLocalDateString();
  const currentMonthStr = getLocalMonthString();

  const todaySpent = useMemo(() => {
    return expenses
      .filter((e) => e.date === todayStr)
      .reduce((acc, cur) => acc + cur.amount, 0);
  }, [expenses, todayStr]);

  const monthlySpent = useMemo(() => {
    return expenses
      .filter((e) => e.date.startsWith(currentMonthStr))
      .reduce((acc, cur) => acc + cur.amount, 0);
  }, [expenses, currentMonthStr]);

  // --- Expenses & Budget Handlers ---
  const handleAddExpense = (expenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    };
    setExpenses((prev) => {
      const updated = [newExpense, ...prev];
      saveExpenses(updated);
      return updated;
    });
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      saveExpenses(updated);
      return updated;
    });
  };

  const handleUpdateBudget = (newBudget: BudgetConfig) => {
    setBudget(newBudget);
    saveBudget(newBudget);
  };

  // --- Savings Jars Handlers ---
  const handleAddSavingsJar = (jarData: Omit<SavingsJar, 'id' | 'currentAmount' | 'history'>) => {
    const newJar: SavingsJar = {
      ...jarData,
      id: `jar_${Date.now()}`,
      currentAmount: 0,
      history: [],
    };
    setSavingsJars((prev) => {
      const updated = [...prev, newJar];
      saveSavingsJars(updated);
      return updated;
    });
  };

  const handleSavingsTransaction = (
    jarId: string,
    amount: number,
    type: 'deposit' | 'withdraw',
    note?: string
  ) => {
    setSavingsJars((prev) => {
      const updated = prev.map((jar) => {
        if (jar.id !== jarId) return jar;

        const effectiveAmount = type === 'deposit' ? amount : -amount;
        const newBalance = Math.max(0, jar.currentAmount + effectiveAmount);

        const newTx = {
          id: `tx_${Date.now()}`,
          date: getLocalDateString(),
          amount,
          type,
          note,
        };

        return {
          ...jar,
          currentAmount: newBalance,
          history: [newTx, ...jar.history],
        };
      });

      saveSavingsJars(updated);
      return updated;
    });
  };

  // --- Habits Handlers ---
  const handleToggleHabitToday = (id: string) => {
    setHabits((prev) => {
      const today = getLocalDateString();
      const updated = prev.map((h) => {
        if (h.id !== id) return h;

        const isCompletedToday = h.completedDates.includes(today);
        let newCompletedDates: string[];
        let newStreak = h.currentStreak;

        if (isCompletedToday) {
          newCompletedDates = h.completedDates.filter((d) => d !== today);
          newStreak = Math.max(0, h.currentStreak - 1);
        } else {
          newCompletedDates = [...h.completedDates, today];
          newStreak = h.currentStreak + 1;
        }

        const newBestStreak = Math.max(h.bestStreak, newStreak);

        return {
          ...h,
          completedDates: newCompletedDates,
          currentStreak: newStreak,
          bestStreak: newBestStreak,
        };
      });

      saveHabits(updated);
      return updated;
    });
  };

  const handleAddHabit = (
    habitData: Omit<Habit, 'id' | 'completedDates' | 'currentStreak' | 'bestStreak'>
  ) => {
    const newHabit: Habit = {
      ...habitData,
      id: `habit_${Date.now()}`,
      currentStreak: 0,
      bestStreak: 0,
      completedDates: [],
    };
    setHabits((prev) => {
      const updated = [...prev, newHabit];
      saveHabits(updated);
      return updated;
    });
  };

  // --- Scratchpad Handler ---
  const handleSaveScratchpad = (text: string) => {
    setScratchpad(text);
    saveScratchpad(text);
  };

  // --- Tasks Handlers ---
  const handleToggleTask = (id: string) => {
    setTasks((prev) => {
      const updated = prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      );
      saveTasks(updated);
      return updated;
    });
  };

  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: Date.now().toString(),
      completed: false,
    };
    setTasks((prev) => {
      const updated = [newTask, ...prev];
      saveTasks(updated);
      return updated;
    });
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      saveTasks(updated);
      return updated;
    });
  };

  // --- Plans Handlers ---
  const handleTogglePlanTask = (planId: string, taskId: string) => {
    setPlans((prevPlans) => {
      const updated = prevPlans.map((plan) => {
        if (plan.id !== planId) return plan;
        const updatedTasks = plan.tasks.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        );
        return {
          ...plan,
          tasks: updatedTasks,
        };
      });
      savePlans(updated);
      return updated;
    });
  };

  const handleAddTaskToPlan = (planId: string, taskTitle: string) => {
    setPlans((prevPlans) => {
      const updated = prevPlans.map((plan) => {
        if (plan.id !== planId) return plan;
        const newTask = {
          id: `task_${Date.now()}`,
          title: taskTitle,
          completed: false,
        };
        return {
          ...plan,
          tasks: [...plan.tasks, newTask],
        };
      });
      savePlans(updated);
      return updated;
    });
  };

  const handleToggleCompletePlan = (planId: string) => {
    setPlans((prevPlans) => {
      const updated = prevPlans.map((plan) => {
        if (plan.id !== planId) return plan;
        return {
          ...plan,
          completed: !plan.completed,
        };
      });
      savePlans(updated);
      return updated;
    });
  };

  const handleSavePlan = (
    planData: {
      name: string;
      targetDate: string;
      description?: string;
    },
    editingPlanId?: string
  ) => {
    setPlans((prevPlans) => {
      let updated: Plan[];
      if (editingPlanId) {
        updated = prevPlans.map((p) =>
          p.id === editingPlanId
            ? {
                ...p,
                name: planData.name,
                targetDate: planData.targetDate,
                description: planData.description,
              }
            : p
        );
      } else {
        const newPlan: Plan = {
          id: `plan_${Date.now()}`,
          name: planData.name,
          targetDate: planData.targetDate,
          description: planData.description,
          completed: false,
          tasks: [],
        };
        updated = [newPlan, ...prevPlans];
      }
      savePlans(updated);
      return updated;
    });
  };

  // --- Notes Handlers ---
  const handleSaveNote = (
    noteData: { title: string; content: string; pinned: boolean },
    existingNoteId?: string
  ) => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    setNotes((prev) => {
      let updated: Note[];
      if (existingNoteId) {
        updated = prev.map((n) =>
          n.id === existingNoteId
            ? {
                ...n,
                title: noteData.title,
                content: noteData.content,
                pinned: noteData.pinned,
                updatedAt: today,
              }
            : n
        );
      } else {
        const newNote: Note = {
          id: `note_${Date.now()}`,
          title: noteData.title,
          content: noteData.content,
          pinned: noteData.pinned,
          createdAt: today,
          updatedAt: today,
        };
        updated = [newNote, ...prev];
      }
      saveNotes(updated);
      return updated;
    });
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      saveNotes(updated);
      return updated;
    });
  };

  const handleTogglePin = (id: string) => {
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned } : n
      );
      saveNotes(updated);
      return updated;
    });
  };

  // --- Reminders Handlers ---
  const handleSaveReminder = async (
    data: {
      title: string;
      dateCategory: ReminderDateCategory;
      dateLabel: string;
      time: string;
    },
    existingReminderId?: string
  ) => {
    if (existingReminderId) {
      const existing = reminders.find((r) => r.id === existingReminderId);
      if (existing?.notificationId) {
        cancelReminderNotification(existing.notificationId).catch((err) =>
          console.warn('[App] Error cancelling previous notification:', err)
        );
      }

      const updatedBase: Reminder = {
        id: existingReminderId,
        title: data.title,
        dateCategory: data.dateCategory,
        dateLabel: data.dateLabel,
        time: data.time,
        completed: existing ? existing.completed : false,
        createdAt: existing ? existing.createdAt : 'Today',
        notificationId: undefined,
      };

      let newNotificationId: string | undefined;
      if (!updatedBase.completed) {
        try {
          const scheduledId = await scheduleReminderNotification(updatedBase);
          if (scheduledId) {
            newNotificationId = scheduledId;
          }
        } catch (err) {
          console.warn('[App] Error scheduling updated reminder notification:', err);
        }
      }

      const finalUpdatedItem: Reminder = {
        ...updatedBase,
        notificationId: newNotificationId,
      };

      setReminders((prev) => {
        const updated = prev.map((r) =>
          r.id === existingReminderId ? finalUpdatedItem : r
        );
        saveReminders(updated);
        return updated;
      });
    } else {
      const newReminderId = `rem_${Date.now()}`;
      const newReminderBase: Reminder = {
        id: newReminderId,
        title: data.title,
        dateCategory: data.dateCategory,
        dateLabel: data.dateLabel,
        time: data.time,
        completed: false,
        createdAt: 'Today',
      };

      let newNotificationId: string | undefined;
      try {
        const scheduledId = await scheduleReminderNotification(newReminderBase);
        if (scheduledId) {
          newNotificationId = scheduledId;
        }
      } catch (err) {
        console.warn('[App] Error scheduling new reminder notification:', err);
      }

      const finalNewReminder: Reminder = {
        ...newReminderBase,
        notificationId: newNotificationId,
      };

      setReminders((prev) => {
        const updated = [finalNewReminder, ...prev];
        saveReminders(updated);
        return updated;
      });
    }
  };

  const handleDeleteReminder = (id: string) => {
    const existing = reminders.find((r) => r.id === id);
    if (existing?.notificationId) {
      cancelReminderNotification(existing.notificationId).catch((err) =>
        console.warn('[App] Error cancelling reminder notification on delete:', err)
      );
    }

    setReminders((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      saveReminders(updated);
      return updated;
    });
  };

  const handleToggleCompleteReminder = async (id: string) => {
    const existing = reminders.find((r) => r.id === id);
    if (!existing) return;

    const willBeCompleted = !existing.completed;

    if (willBeCompleted) {
      if (existing.notificationId) {
        cancelReminderNotification(existing.notificationId).catch((err) =>
          console.warn('[App] Error cancelling notification on complete:', err)
        );
      }

      setReminders((prev) => {
        const updated = prev.map((r) =>
          r.id === id
            ? { ...r, completed: true, notificationId: undefined }
            : r
        );
        saveReminders(updated);
        return updated;
      });
    } else {
      let newNotificationId: string | undefined;
      try {
        const scheduledId = await scheduleReminderNotification({
          ...existing,
          completed: false,
        });
        if (scheduledId) {
          newNotificationId = scheduledId;
        }
      } catch (err) {
        console.warn('[App] Error scheduling notification on uncomplete:', err);
      }

      setReminders((prev) => {
        const updated = prev.map((r) =>
          r.id === id
            ? {
                ...r,
                completed: false,
                notificationId: newNotificationId,
              }
            : r
        );
        saveReminders(updated);
        return updated;
      });
    }
  };

  // --- Profile Handler ---
  const handleSaveProfile = (updatedProfile: Profile) => {
    setProfile(updatedProfile);
    saveProfile(updatedProfile);
  };

  // --- Daily Routine Handlers ---
  const applyRoutineUpdate = (nextState: DailyRoutineState) => {
    setRoutineState(nextState);
    saveDailyRoutine(nextState);
    syncRoutineNotifications(nextState)
      .then((synced) => {
        setRoutineState(synced);
        saveDailyRoutine(synced);
      })
      .catch(() => {});
  };

  const handleToggleRoutineItem = (id: string) => {
    const nextState: DailyRoutineState = {
      ...routineState,
      items: routineState.items.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      ),
    };
    applyRoutineUpdate(nextState);
  };

  const handleToggleMasterMute = () => {
    const nextState: DailyRoutineState = {
      ...routineState,
      masterMuted: !routineState.masterMuted,
    };
    applyRoutineUpdate(nextState);
  };

  const handleSaveRoutineItem = (
    itemData: Omit<RoutineItem, 'id' | 'notificationId'>,
    existingId?: string
  ) => {
    let nextItems: RoutineItem[];
    if (existingId) {
      nextItems = routineState.items.map((item) =>
        item.id === existingId ? { ...item, ...itemData } : item
      );
    } else {
      const newItem: RoutineItem = {
        ...itemData,
        id: `routine_${Date.now()}`,
      };
      nextItems = [...routineState.items, newItem];
    }
    applyRoutineUpdate({
      ...routineState,
      items: sortRoutineItems(nextItems),
    });
  };

  const handleDeleteRoutineItem = (id: string) => {
    applyRoutineUpdate({
      ...routineState,
      items: routineState.items.filter((item) => item.id !== id),
    });
  };

  // --- Screen Routing ---
  const renderCurrentScreen = () => {
    if (isAssistantOpen) {
      return (
        <AssistantScreen
          onBack={handleCloseAssistant}
          initialQuery={assistantInitialQuery}
          tasks={tasks}
          plans={plans}
          notes={notes}
          reminders={reminders}
          profile={profile}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onSaveNote={handleSaveNote}
          onDeleteNote={handleDeleteNote}
          onSavePlan={handleSavePlan}
          onToggleCompletePlan={handleToggleCompletePlan}
          onSaveReminder={handleSaveReminder}
          onToggleCompleteReminder={handleToggleCompleteReminder}
          onDeleteReminder={handleDeleteReminder}
        />
      );
    }

    switch (activeTab) {
      case 'tasks':
        return (
          <TasksScreen
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
          />
        );
      case 'finance':
        return (
          <FinanceScreen
            expenses={expenses}
            budget={budget}
            savingsJars={savingsJars}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
            onUpdateBudget={handleUpdateBudget}
            onAddSavingsJar={handleAddSavingsJar}
            onSavingsTransaction={handleSavingsTransaction}
          />
        );
      case 'more':
        if (moreSubScreen === 'whiteboard') {
          return (
            <WhiteboardScreen
              onBack={() => setMoreSubScreen('menu')}
            />
          );
        }
        if (moreSubScreen === 'calendar') {
          return (
            <CalendarScreen
              tasks={tasks}
              expenses={expenses}
              onBack={() => setMoreSubScreen('menu')}
              onAddTask={handleAddTask}
              onAddExpense={handleAddExpense}
              onToggleTask={handleToggleTask}
            />
          );
        }
        if (moreSubScreen === 'lifehub') {
          return (
            <LifeHubScreen
              habits={habits}
              onToggleHabitToday={handleToggleHabitToday}
              onAddHabit={handleAddHabit}
              scratchpadText={scratchpad}
              onSaveScratchpad={handleSaveScratchpad}
              onBack={() => setMoreSubScreen('menu')}
              onNavigateToNotes={() => setMoreSubScreen('notes')}
              onNavigateToReminders={() => setMoreSubScreen('reminders')}
            />
          );
        }
        if (moreSubScreen === 'plans') {
          return (
            <PlansScreen
              plans={plans}
              onBack={() => setMoreSubScreen('menu')}
              onTogglePlanTask={handleTogglePlanTask}
              onAddTaskToPlan={handleAddTaskToPlan}
              onToggleCompletePlan={handleToggleCompletePlan}
              onSavePlan={handleSavePlan}
            />
          );
        }
        if (moreSubScreen === 'notes') {
          return (
            <NotesScreen
              onBack={() => setMoreSubScreen('menu')}
              notes={notes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onTogglePin={handleTogglePin}
            />
          );
        }
        if (moreSubScreen === 'reminders') {
          return (
            <RemindersScreen
              onBack={() => setMoreSubScreen('menu')}
              initialSection={remindersSection}
              reminders={reminders}
              onSaveReminder={handleSaveReminder}
              onDeleteReminder={handleDeleteReminder}
              onToggleCompleteReminder={handleToggleCompleteReminder}
              routineState={routineState}
              onToggleRoutineItem={handleToggleRoutineItem}
              onToggleMasterMute={handleToggleMasterMute}
              onSaveRoutineItem={handleSaveRoutineItem}
              onDeleteRoutineItem={handleDeleteRoutineItem}
            />
          );
        }
        if (moreSubScreen === 'profile') {
          return (
            <ProfileScreen
              profile={profile}
              onBack={() => setMoreSubScreen('menu')}
              onSaveProfile={handleSaveProfile}
            />
          );
        }
        if (moreSubScreen === 'settings') {
          return (
            <SettingsScreen
              profile={profile}
              onBack={() => setMoreSubScreen('menu')}
              onSaveProfile={handleSaveProfile}
              onDataRestored={loadAllData}
            />
          );
        }
        return (
          <MoreScreen
            onNavigateToWhiteboard={() => setMoreSubScreen('whiteboard')}
            onNavigateToCalendar={() => setMoreSubScreen('calendar')}
            onNavigateToLifeHub={() => setMoreSubScreen('lifehub')}
            onNavigateToPlans={() => setMoreSubScreen('plans')}
            onNavigateToNotes={() => setMoreSubScreen('notes')}
            onNavigateToReminders={() => setMoreSubScreen('reminders')}
            onNavigateToProfile={() => setMoreSubScreen('profile')}
            onNavigateToSettings={() => setMoreSubScreen('settings')}
          />
        );
      case 'home':
      default:
        return (
          <HomeScreen
            userName={profile.preferredName || profile.name || 'Gautam'}
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onOpenAssistant={handleOpenAssistant}
            todaySpent={todaySpent}
            monthlySpent={monthlySpent}
            monthlyLimit={budget.monthlyBudget}
            onAddExpense={handleAddExpense}
            onAddExpensePress={() => setIsQuickExpenseModalOpen(true)}
            onViewFinancePress={() => setActiveTab('finance')}
            habits={habits}
            onToggleHabitToday={handleToggleHabitToday}
            onViewLifeHubPress={() => {
              setActiveTab('more');
              setMoreSubScreen('lifehub');
            }}
            routineState={routineState}
            onOpenRoutine={() => {
              setActiveTab('more');
              setRemindersSection('routine');
              setMoreSubScreen('reminders');
            }}
            onOpenWhiteboard={() => {
              setActiveTab('more');
              setMoreSubScreen('whiteboard');
            }}
            onOpenCalendar={() => {
              setActiveTab('more');
              setMoreSubScreen('calendar');
            }}
            onOpenPlans={() => {
              setActiveTab('more');
              setMoreSubScreen('plans');
            }}
            onViewTasksPress={() => setActiveTab('tasks')}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView
          style={[styles.loadingContainer, { backgroundColor: colors.bgApp }]}
        >
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <ActivityIndicator size="large" color={colors.textAccent} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading Personal Assistant...
          </Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <SafeAreaView
          style={[styles.safeArea, { backgroundColor: colors.bgApp }]}
          edges={['top', 'left', 'right']}
        >
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
            {/* Main Screen Content */}
            <View style={styles.screenContainer}>
              {renderCurrentScreen()}
            </View>

            {/* Global Quick Add Expense Modal (Home & Widget Deep Link) */}
            <AddExpenseModal
              visible={isQuickExpenseModalOpen}
              onClose={() => setIsQuickExpenseModalOpen(false)}
              onAddExpense={(data) => {
                handleAddExpense(data);
                setIsQuickExpenseModalOpen(false);
              }}
            />

            {/* Global Quick Add Task Modal (Widget Deep Link) */}
            <AddTaskModal
              visible={isQuickTaskModalOpen}
              onClose={() => setIsQuickTaskModalOpen(false)}
              onAddTask={(data) => {
                handleAddTask(data);
                setIsQuickTaskModalOpen(false);
              }}
            />

            {/* Fixed 4-Tab Bottom Navigation (hidden on fullscreen Whiteboard & Assistant) */}
            {!isAssistantOpen && !(activeTab === 'more' && moreSubScreen === 'whiteboard') && (
              <BottomNavigation
                activeTab={activeTab}
                onTabChange={handleTabChange}
              />
            )}
          </View>
        </SafeAreaView>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    position: 'relative',
  },
  screenContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
