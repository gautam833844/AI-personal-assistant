import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {
  FileText,
  Bell,
  Brain,
  Settings,
  Palette,
  CalendarDays,
  Flame,
  Compass,
  ChevronRight,
} from 'lucide-react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface MoreScreenProps {
  onNavigateToNotes: () => void;
  onNavigateToReminders: () => void;
  onNavigateToLifeHub: () => void;
  onNavigateToWhiteboard: () => void;
  onNavigateToCalendar: () => void;
  onNavigateToPlans: () => void;
  onNavigateToProfile: () => void;
  onNavigateToSettings: () => void;
}

export const MoreScreen: React.FC<MoreScreenProps> = ({
  onNavigateToNotes,
  onNavigateToReminders,
  onNavigateToLifeHub,
  onNavigateToWhiteboard,
  onNavigateToCalendar,
  onNavigateToPlans,
  onNavigateToProfile,
  onNavigateToSettings,
}) => {
  const { colors, isDark } = useTheme();

  const menuOptions = [
    {
      id: 'whiteboard',
      title: 'Whiteboard',
      subtitle: 'Freehand canvas, diagrams & visual sketches',
      icon: Palette,
      iconColor: '#ec4899',
      iconBg: isDark ? '#371b2e' : '#fdf2f8',
      onPress: onNavigateToWhiteboard,
    },
    {
      id: 'calendar',
      title: 'Calendar',
      subtitle: 'Monthly view of due tasks, bills & expenses',
      icon: CalendarDays,
      iconColor: '#2563eb',
      iconBg: isDark ? '#172554' : '#eff6ff',
      onPress: onNavigateToCalendar,
    },
    {
      id: 'lifehub',
      title: 'Life Hub',
      subtitle: 'Daily habit streaks & quick scratchpad',
      icon: Flame,
      iconColor: '#f97316',
      iconBg: isDark ? '#3a1f10' : '#fff7ed',
      onPress: onNavigateToLifeHub,
    },
    {
      id: 'plans',
      title: 'Plans & Goals',
      subtitle: 'Long-term goals & milestone tasklists',
      icon: Compass,
      iconColor: '#8b5cf6',
      iconBg: isDark ? '#261a45' : '#f5f3ff',
      onPress: onNavigateToPlans,
    },
    {
      id: 'notes',
      title: 'Notes',
      subtitle: 'Personal notes, thoughts & quick ideas',
      icon: FileText,
      iconColor: '#0284c7',
      iconBg: isDark ? '#0c2e4e' : '#f0f9ff',
      onPress: onNavigateToNotes,
    },
    {
      id: 'reminders',
      title: 'Routine & Reminders',
      subtitle: 'Daily routine alarms, alerts & to-dos',
      icon: Bell,
      iconColor: '#ea580c',
      iconBg: isDark ? '#371e11' : '#fff7ed',
      onPress: onNavigateToReminders,
    },
    {
      id: 'memory',
      title: 'My Information',
      subtitle: 'Personal memory, preferences & facts',
      icon: Brain,
      iconColor: '#9333ea',
      iconBg: isDark ? '#2c134d' : '#faf5ff',
      onPress: onNavigateToProfile,
    },
    {
      id: 'settings',
      title: 'Settings & Theme',
      subtitle: 'Dark/Light mode, assistant & 1-click backup',
      icon: Settings,
      iconColor: colors.textSecondary,
      iconBg: colors.cardSubtle,
      onPress: onNavigateToSettings,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Hub & Tools
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Personal productivity, whiteboard & settings
          </Text>
        </View>

        {/* Menu Options List */}
        <View style={styles.menuList}>
          {menuOptions.map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.7}
                style={[
                  styles.menuCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={item.onPress}
                accessibilityRole="button"
                accessibilityLabel={item.title}
              >
                <View style={[styles.iconWrap, { backgroundColor: item.iconBg }]}>
                  <Icon size={20} color={item.iconColor} />
                </View>

                <View style={styles.textWrap}>
                  <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
                    {item.subtitle}
                  </Text>
                </View>

                <ChevronRight size={18} color={colors.textTertiary} />
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 110,
    gap: SPACING.xl,
  },
  header: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
    gap: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  menuList: {
    gap: SPACING.md,
  },
  menuCard: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 3,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  menuSubtitle: {
    fontSize: 12.5,
  },
});
