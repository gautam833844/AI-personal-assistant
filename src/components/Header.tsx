import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Moon, Sun } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { RADIUS, SPACING } from '../constants/theme';

interface HeaderProps {
  userName?: string;
}

export const Header: React.FC<HeaderProps> = ({ userName = 'Gautam' }) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const now = new Date();

  const getGreeting = (): string => {
    const hours = now.getHours();
    if (hours < 12) return 'Good morning';
    if (hours < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = now
    .toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    })
    .toUpperCase();

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.textWrap}>
          <Text style={[styles.dateText, { color: colors.textTertiary }]}>
            {formattedDate}
          </Text>
          <Text style={[styles.greetingTitle, { color: colors.textPrimary }]}>
            Hi, {userName} 👋
          </Text>
          <Text style={[styles.timeGreetingText, { color: colors.textSecondary }]}>
            {getGreeting()}
          </Text>
        </View>

        {/* Quick Theme Switcher Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.themeToggleBtn,
            {
              backgroundColor: colors.cardSubtle,
              borderColor: colors.border,
            },
          ]}
          onPress={toggleTheme}
          accessibilityRole="button"
          accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun size={18} color="#fbbf24" strokeWidth={2.4} />
          ) : (
            <Moon size={18} color={colors.textPrimary} strokeWidth={2.2} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  textWrap: {
    gap: 4,
    flex: 1,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  greetingTitle: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
  },
  timeGreetingText: {
    fontSize: 15,
    fontWeight: '500',
  },
  themeToggleBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
});
