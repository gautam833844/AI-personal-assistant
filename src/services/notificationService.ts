import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Reminder } from '../types/reminder';
import { DailyRoutineState, RoutineItem } from '../types/routine';

export const REMINDERS_CHANNEL_ID = 'reminders_channel';
export const ROUTINE_CHANNEL_ID = 'routine_alarms_channel';

let isInitialized = false;

/**
 * Parses a reminder's date category and time string into a concrete future Date.
 * Supports 12-hour (e.g. "4:00 PM", "09:00 AM", "4 PM") and 24-hour (e.g. "16:00") formats.
 * If the calculated trigger time is in the past or invalid, returns null.
 */
export function parseReminderDateTime(
  dateCategory: 'today' | 'upcoming',
  timeStr: string,
  now: Date = new Date()
): Date | null {
  if (!timeStr || typeof timeStr !== 'string') return null;

  const trimmed = timeStr.trim();
  let hours = 0;
  let minutes = 0;

  const match12 = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = match12[2] ? parseInt(match12[2], 10) : 0;
    const meridiem = match12[3].toUpperCase();

    if (h < 1 || h > 12 || m < 0 || m > 59) return null;
    if (meridiem === 'PM' && h < 12) h += 12;
    if (meridiem === 'AM' && h === 12) h = 0;

    hours = h;
    minutes = m;
  } else {
    const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      const h = parseInt(match24[1], 10);
      const m = match24[2] ? parseInt(match24[2], 10) : 0;
      if (h < 0 || h > 23 || m < 0 || m > 59) return null;
      hours = h;
      minutes = m;
    } else {
      return null;
    }
  }

  const targetDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0,
    0
  );

  if (dateCategory === 'upcoming') {
    targetDate.setDate(targetDate.getDate() + 1);
  }

  if (targetDate.getTime() <= now.getTime()) {
    return null;
  }

  return targetDate;
}

/**
 * Initializes foreground notification presentation and Android notification channels.
 */
export async function initNotifications(): Promise<void> {
  if (isInitialized) return;

  try {
    if (Platform.OS === 'web') return;

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync(REMINDERS_CHANNEL_ID, {
          name: 'Reminders',
          description: 'Notifications for scheduled tasks and reminders',
          importance: Notifications.AndroidImportance.HIGH,
          enableVibrate: true,
        });
      } catch {
        // Ignore channel setup errors inside Expo Go
      }

      try {
        await Notifications.setNotificationChannelAsync(ROUTINE_CHANNEL_ID, {
          name: 'Daily Routine Alarms',
          description: 'Daily repeating alarms for Morning, Afternoon & Evening routine',
          importance: Notifications.AndroidImportance.MAX,
          enableVibrate: true,
        });
      } catch {
        // Ignore channel setup errors inside Expo Go
      }
    }

    isInitialized = true;
  } catch (error) {
    console.warn('[notificationService] Failed to initialize notifications:', error);
  }
}

/**
 * Requests or verifies device notification permissions.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') return false;

    const settings = await Notifications.getPermissionsAsync();
    let granted =
      settings.granted ||
      settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL ||
      settings.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED;

    if (!granted && settings.canAskAgain) {
      const requested = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      });
      granted =
        requested.granted ||
        requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL ||
        requested.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED;
    }

    return Boolean(granted);
  } catch (error) {
    console.warn('[notificationService] Error checking/requesting permissions:', error);
    return false;
  }
}

/**
 * Schedules a native local notification for a Reminder.
 */
export async function scheduleReminderNotification(
  reminder: Reminder
): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return null;
    if (reminder.completed) return null;

    const triggerDate = parseReminderDateTime(reminder.dateCategory, reminder.time);
    if (!triggerDate) return null;

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return null;

    await initNotifications();

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Reminder',
        body: reminder.title,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { reminderId: reminder.id, type: 'one_off_reminder' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: REMINDERS_CHANNEL_ID,
      },
    });

    return notificationId;
  } catch (error) {
    console.warn(
      `[notificationService] Failed to schedule notification for reminder "${reminder.title}":`,
      error
    );
    return null;
  }
}

/**
 * Cancels a scheduled local notification.
 */
export async function cancelReminderNotification(
  notificationId?: string | null
): Promise<void> {
  if (!notificationId) return;

  try {
    if (Platform.OS === 'web') return;
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn(
      `[notificationService] Failed to cancel notification "${notificationId}":`,
      error
    );
  }
}

async function scheduleSingleRoutineAlarm(item: RoutineItem): Promise<string | undefined> {
  const content: Notifications.NotificationContentInput = {
    title: `Routine · ${item.timeRangeLabel}`,
    body: `Time for: ${item.title}`,
    sound: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
    data: { routineId: item.id, type: 'daily_routine' },
  };

  try {
    // Attempt exact alarmClock delivery on Android first
    return await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: item.startHour,
        minute: item.startMinute,
        channelId: ROUTINE_CHANNEL_ID,
        ...(Platform.OS === 'android' ? { delivery: 'alarmClock' as const } : {}),
      },
    });
  } catch {
    // Fallback to standard daily repeating trigger if exact alarm clock permission is restricted
    try {
      return await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: item.startHour,
          minute: item.startMinute,
          channelId: ROUTINE_CHANNEL_ID,
        },
      });
    } catch {
      return undefined;
    }
  }
}

/**
 * Cancels previous routine alarms and schedules daily repeating notifications
 * for all enabled routine items (unless masterMuted is true).
 */
export async function syncRoutineNotifications(
  routineState: DailyRoutineState
): Promise<DailyRoutineState> {
  if (Platform.OS === 'web') {
    return routineState;
  }

  try {
    await initNotifications();

    // Cancel all existing routine notifications by metadata + stored IDs
    const scheduled = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
    const routineScheduledIds = new Set<string>();
    for (const entry of scheduled) {
      if (entry.content?.data?.type === 'daily_routine') {
        routineScheduledIds.add(entry.identifier);
      }
    }
    for (const item of routineState.items) {
      if (item.notificationId) {
        routineScheduledIds.add(item.notificationId);
      }
    }

    await Promise.all(
      Array.from(routineScheduledIds).map((id) =>
        Notifications.cancelScheduledNotificationAsync(id).catch(() => {})
      )
    );

    if (routineState.masterMuted) {
      return {
        ...routineState,
        items: routineState.items.map((item) => ({ ...item, notificationId: undefined })),
      };
    }

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      return {
        ...routineState,
        items: routineState.items.map((item) => ({ ...item, notificationId: undefined })),
      };
    }

    const updatedItems = await Promise.all(
      routineState.items.map(async (item) => {
        if (!item.enabled) {
          return { ...item, notificationId: undefined };
        }
        const notifId = await scheduleSingleRoutineAlarm(item);
        return { ...item, notificationId: notifId };
      })
    );

    return {
      ...routineState,
      items: updatedItems,
    };
  } catch (err) {
    console.warn('[notificationService] Failed syncing routine alarms:', err);
    return routineState;
  }
}

/**
 * Fires an immediate 2-second test notification to verify sound & banner on device.
 */
export async function sendTestRoutineNotification(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') return false;

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return false;

    await initNotifications();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Routine Alarm Test ✅',
        body: 'Daily Routine alarms are active and working properly!',
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: { type: 'routine_test' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
        channelId: ROUTINE_CHANNEL_ID,
      },
    });
    return true;
  } catch (err) {
    console.warn('[notificationService] Failed sending test notification:', err);
    return false;
  }
}
