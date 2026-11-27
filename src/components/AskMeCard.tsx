import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, Mic } from 'lucide-react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface AskMeCardProps {
  onOpenAssistant?: (initialQuery?: string) => void;
}

export const AskMeCard: React.FC<AskMeCardProps> = ({ onOpenAssistant }) => {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');

  const handleSubmit = () => {
    if (onOpenAssistant) {
      onOpenAssistant(query.trim() || undefined);
      setQuery('');
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
      onPress={() => onOpenAssistant?.(query.trim() || undefined)}
      accessibilityRole="button"
      accessibilityLabel="Ask assistant"
    >
      <View style={styles.iconWrap}>
        <Search size={18} color={colors.textTertiary} />
      </View>
      <TextInput
        style={[styles.input, { color: colors.textPrimary }]}
        placeholder="Ask Atlas assistant anything..."
        placeholderTextColor={colors.textTertiary}
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
      />
      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.micButton, { backgroundColor: colors.cardSubtle }]}
        onPress={() => onOpenAssistant?.()}
        accessibilityRole="button"
        accessibilityLabel="Voice input"
      >
        <Mic size={18} color={colors.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  iconWrap: {
    paddingLeft: SPACING.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: SPACING.sm,
  },
  micButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
