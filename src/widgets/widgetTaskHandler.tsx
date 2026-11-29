import React from 'react';
import { Linking } from 'react-native';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadWidgetSnapshot } from './widgetData';
import { TodayOverviewWidget } from './TodayOverviewWidget';
import { RoutineTasksWidget } from './RoutineTasksWidget';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetName = props.widgetInfo.widgetName;

  if (props.widgetAction === 'WIDGET_DELETED') {
    return;
  }

  if (props.widgetAction === 'WIDGET_CLICK') {
    const uri = typeof props.clickActionData?.uri === 'string'
      ? props.clickActionData.uri
      : 'personal-assistant://home';
    Linking.openURL(uri).catch(() => {});
  }

  const snapshot = await loadWidgetSnapshot();

  switch (widgetName) {
    case 'TodayOverviewWidget':
      props.renderWidget(<TodayOverviewWidget data={snapshot} />);
      break;
    case 'RoutineTasksWidget':
      props.renderWidget(<RoutineTasksWidget data={snapshot} />);
      break;
    default:
      break;
  }
}
