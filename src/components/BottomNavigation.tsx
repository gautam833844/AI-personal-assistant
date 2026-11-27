import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Home,
  CheckSquare,
  Wallet,
  MoreHorizontal,
  type LucideIcon,
} from 'lucide-react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

export type NavTab = 'home' | 'tasks' | 'finance' | 'more';

interface BottomNavigationProps {
  activeTab?: NavTab;
  onTabChange?: (tab: NavTab) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab = 'home',
  onTabChange,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  const navItems: {
    id: NavTab;
    label: string;
    IconComponent: LucideIcon;
  }[] = [
    { id: 'home', label: 'Home', IconComponent: Home },
    { id: 'tasks', label: 'Tasks', IconComponent: CheckSquare },
    { id: 'finance', label: 'Finance', IconComponent: Wallet },
    { id: 'more', label: 'More', IconComponent: MoreHorizontal },
  ];

  return (
    <View
      style={[
        styles.bottomBar,
        {
          backgroundColor: isDark
            ? 'rgba(20, 27, 45, 0.98)'
            : 'rgba(255, 255, 255, 0.98)',
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      {navItems.map((item) => {
        const isActive = activeTab === item.id;
        const Icon = item.IconComponent;
        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.7}
            style={styles.navItem}
            onPress={() => onTabChange && onTabChange(item.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <View
              style={[
                styles.iconWrap,
                isActive && {
                  backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(37, 99, 235, 0.1)',
                },
              ]}
            >
              <Icon
                size={20}
                color={isActive ? colors.textAccent : colors.textTertiary}
                strokeWidth={isActive ? 2.4 : 2}
              />
            </View>
            <Text
              style={[
                styles.navLabel,
                { color: isActive ? colors.textAccent : colors.textTertiary },
                isActive && styles.navLabelActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomBar: {
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: SPACING.xs + 4,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 2,
  },
  iconWrap: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  navLabelActive: {
    fontWeight: '700',
  },
});
