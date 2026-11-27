import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Reminder } from '../types/reminder';

export const REMINDERS_CHANNEL_ID = 'reminders_channel';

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

  // 12-hour format: e.g. 09:00 AM, 9:00 AM, 4 PM, 12:00 PM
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
    // 24-hour format: e.g. 16:00
    const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      const h = parseInt(match24[1], 10);
      const m = parseInt(match24[2], 10);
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

  // If the trigger time is already in the past, return null
  if (targetDate.getTime() <= now.getTime()) {
    return null;
  }

  return targetDate;
}

/**
 * Initializes notification configuration:
 * 1. Global foreground notification presentation handler.
 * 2. Android notification channel for high-priority reminder alerts.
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
        // Ignore channel setup warnings in Expo Go / restricted Android environments
      }
    }

    isInitialized = true;
  } catch (error) {
    console.warn('[notificationService] Failed to initialize notifications:', error);
  }
}

/**
 * Requests or verifies device notification permissions.
 * Returns true if granted, false otherwise. Never throws.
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
 * Returns the notificationId string, or null if past/denied/failed.
 */
export async function scheduleReminderNotification(
  reminder: Reminder
): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return null;

    // Do not schedule notifications for completed reminders
    if (reminder.completed) return null;

    // Calculate future trigger date
    const triggerDate = parseReminderDateTime(reminder.dateCategory, reminder.time);
    if (!triggerDate) {
      // Trigger is in the past or invalid; gracefully skip scheduling
      return null;
    }

    // Ensure permissions
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      return null;
    }

    // Ensure channel is ready
    await initNotifications();

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Reminder',
        body: reminder.title,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { reminderId: reminder.id },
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
 * Safe to call with undefined or null; never throws.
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
