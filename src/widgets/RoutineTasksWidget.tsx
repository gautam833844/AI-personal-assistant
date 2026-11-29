import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { WidgetSnapshot } from './widgetData';

interface RoutineTasksWidgetProps {
  data: WidgetSnapshot;
}

export function RoutineTasksWidget({ data }: RoutineTasksWidgetProps) {
  const { isDark } = data;

  const bgCard = isDark ? '#141b2d' : '#ffffff';
  const bgSubtle = isDark ? '#1e293b' : '#f1f5f9';
  const borderCard = isDark ? '#27344d' : '#e2e8f0';
  const textPrimary = isDark ? '#ffffff' : '#0f172a';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const textPositive = isDark ? '#10b981' : '#059669';
  const textRoutine = isDark ? '#f59e0b' : '#d97706';
  const accentText = isDark ? '#38bdf8' : '#2563eb';

  const activeBadge = data.currentRoutine ? 'NOW ACTIVE' : 'UP NEXT';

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
      {/* Active Routine Banner */}
      <FlexWidget
        style={{
          width: 'match_parent',
          backgroundColor: bgSubtle,
          borderRadius: 12,
          paddingHorizontal: 10,
          paddingVertical: 7,
        }}
      >
        <FlexWidget
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: 'match_parent',
          }}
        >
          <TextWidget
            text={activeBadge}
            style={{
              fontSize: 9,
              fontWeight: '800',
              color: textRoutine,
              letterSpacing: 0.6,
            }}
          />
          <TextWidget
            text={data.nextRoutineLabel}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 10,
              fontWeight: '500',
              color: textSecondary,
            }}
          />
        </FlexWidget>
        <TextWidget
          text={data.activeRoutineLabel}
          maxLines={1}
          truncate="END"
          style={{
            fontSize: 13.5,
            fontWeight: '800',
            color: textPrimary,
            marginTop: 2,
          }}
        />
      </FlexWidget>

      {/* Top 3 Pending Tasks Header */}
      <FlexWidget
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: 'match_parent',
          marginTop: 6,
          marginBottom: 4,
        }}
      >
        <TextWidget
          text={`TODAY'S TASKS (${data.pendingTasksCount} pending)`}
          style={{
            fontSize: 10,
            fontWeight: '700',
            color: textSecondary,
            letterSpacing: 0.5,
          }}
        />
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'personal-assistant://add-task' }}
          style={{
            backgroundColor: bgSubtle,
            borderRadius: 99,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <TextWidget
            text="+ Task"
            style={{
              fontSize: 10.5,
              fontWeight: '700',
              color: accentText,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Task Rows (up to 3) */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flex: 1,
          justifyContent: 'flex-start',
          flexGap: 4,
        }}
      >
        {data.topPendingTodayTasks.length === 0 ? (
          <TextWidget
            text="All tasks completed for today!"
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: textPositive,
            }}
          />
        ) : (
          data.topPendingTodayTasks.map((task) => (
            <FlexWidget
              key={task.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                width: 'match_parent',
                flexGap: 6,
              }}
            >
              <TextWidget
                text={task.priority === 'high' ? '●' : '○'}
                style={{
                  fontSize: 10,
                  fontWeight: '700',
                  color: task.priority === 'high' ? '#ef4444' : textPositive,
                }}
              />
              <FlexWidget style={{ flex: 1 }}>
                <TextWidget
                  text={task.title}
                  maxLines={1}
                  truncate="END"
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: textPrimary,
                  }}
                />
              </FlexWidget>
            </FlexWidget>
          ))
        )}
      </FlexWidget>
    </FlexWidget>
  );
}
