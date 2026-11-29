import React from 'react';
import { Platform } from 'react-native';
import { loadWidgetSnapshot } from './widgetData';
import { TodayOverviewWidget } from './TodayOverviewWidget';
import { RoutineTasksWidget } from './RoutineTasksWidget';

let isRefreshing = false;
let pendingRefresh = false;

/**
 * Requests live widget updates for all registered Android home screen widgets.
 * Safe no-op on iOS, web, or Expo Go where the native widget bridge isn't present.
 */
export async function refreshAllWidgets(): Promise<void> {
  if (Platform.OS !== 'android') return;

  if (isRefreshing) {
    pendingRefresh = true;
    return;
  }

  isRefreshing = true;
  try {
    const { requestWidgetUpdate } = await import('react-native-android-widget');
    const snapshot = await loadWidgetSnapshot();

    await Promise.allSettled([
      requestWidgetUpdate({
        widgetName: 'TodayOverviewWidget',
        renderWidget: () => <TodayOverviewWidget data={snapshot} />,
        widgetNotFound: () => {},
      }),
      requestWidgetUpdate({
        widgetName: 'RoutineTasksWidget',
        renderWidget: () => <RoutineTasksWidget data={snapshot} />,
        widgetNotFound: () => {},
      }),
    ]);
  } catch {
    // Gracefully ignore when running inside Expo Go without custom native widget module
  } finally {
    isRefreshing = false;
    if (pendingRefresh) {
      pendingRefresh = false;
      void refreshAllWidgets();
    }
  }
}
