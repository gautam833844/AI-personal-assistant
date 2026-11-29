import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { WidgetSnapshot } from './widgetData';

interface TodayOverviewWidgetProps {
  data: WidgetSnapshot;
}

export function TodayOverviewWidget({ data }: TodayOverviewWidgetProps) {
  const { isDark } = data;

  const bgCard = isDark ? '#141b2d' : '#ffffff';
  const bgSubtle = isDark ? '#1e293b' : '#f1f5f9';
  const borderCard = isDark ? '#27344d' : '#e2e8f0';
  const textPrimary = isDark ? '#ffffff' : '#0f172a';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const textPositive = isDark ? '#10b981' : '#059669';
  const textRoutine = isDark ? '#f59e0b' : '#d97706';
  const textNegative = '#ef4444';
  const accentBg = isDark ? '#2563eb' : '#2563eb';
  const taskBtnBg = isDark ? '#1e293b' : '#eff6ff';
  const taskBtnText = isDark ? '#38bdf8' : '#2563eb';

  const routinePrefix = data.currentRoutine ? 'NOW' : 'NEXT';

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: 'personal-assistant://home' }}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: bgCard,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: borderCard,
        paddingHorizontal: 14,
        paddingVertical: 12,
        justifyContent: 'space-between',
      }}
    >
      {/* Top Row: Routine Status Pill */}
      <FlexWidget
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: 'match_parent',
        }}
      >
        <TextWidget
          text="TODAY OVERVIEW"
          style={{
            fontSize: 10,
            fontWeight: '700',
            color: textSecondary,
            letterSpacing: 0.6,
          }}
        />
        <FlexWidget
          style={{
            backgroundColor: bgSubtle,
            borderRadius: 99,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <TextWidget
            text={`${routinePrefix} · ${data.activeRoutineLabel}`}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 10,
              fontWeight: '700',
              color: textRoutine,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Middle Stats Row */}
      <FlexWidget
        style={{
          flexDirection: 'row',
          width: 'match_parent',
          flexGap: 8,
          marginVertical: 6,
        }}
      >
        <FlexWidget
          style={{
            flex: 1,
            backgroundColor: bgSubtle,
            borderRadius: 12,
            paddingHorizontal: 10,
            paddingVertical: 8,
          }}
        >
          <TextWidget
            text="TODAY SPENT"
            style={{
              fontSize: 9,
              fontWeight: '700',
              color: textSecondary,
            }}
          />
          <TextWidget
            text={data.todaySpentFormatted}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 15,
              fontWeight: '800',
              color: textPrimary,
              marginTop: 2,
            }}
          />
        </FlexWidget>

        <FlexWidget
          style={{
            flex: 1,
            backgroundColor: bgSubtle,
            borderRadius: 12,
            paddingHorizontal: 10,
            paddingVertical: 8,
          }}
        >
          <TextWidget
            text="BUDGET LEFT"
            style={{
              fontSize: 9,
              fontWeight: '700',
              color: textSecondary,
            }}
          />
          <TextWidget
            text={data.remainingBudgetFormatted}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 15,
              fontWeight: '800',
              color: data.isOverBudget ? textNegative : textPositive,
              marginTop: 2,
            }}
          />
        </FlexWidget>

        <FlexWidget
          style={{
            width: 78,
            backgroundColor: bgSubtle,
            borderRadius: 12,
            paddingHorizontal: 10,
            paddingVertical: 8,
          }}
        >
          <TextWidget
            text="TASKS"
            style={{
              fontSize: 9,
              fontWeight: '700',
              color: textSecondary,
            }}
          />
          <TextWidget
            text={`${data.pendingTasksCount} left`}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 15,
              fontWeight: '800',
              color: textPrimary,
              marginTop: 2,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Quick Action Pills */}
      <FlexWidget
        style={{
          flexDirection: 'row',
          width: 'match_parent',
          flexGap: 8,
        }}
      >
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'personal-assistant://add-expense' }}
          style={{
            flex: 1,
            backgroundColor: accentBg,
            borderRadius: 10,
            paddingVertical: 7,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TextWidget
            text="+ ₹ Expense"
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: '#ffffff',
            }}
          />
        </FlexWidget>

        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'personal-assistant://add-task' }}
          style={{
            flex: 1,
            backgroundColor: taskBtnBg,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: borderCard,
            paddingVertical: 7,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TextWidget
            text="+ Task"
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: taskBtnText,
            }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}
