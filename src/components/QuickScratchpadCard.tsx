import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { StickyNote, Check, Trash2 } from 'lucide-react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface QuickScratchpadCardProps {
  initialText: string;
  onSaveScratchpad: (text: string) => void;
}

export const QuickScratchpadCard: React.FC<QuickScratchpadCardProps> = ({
  initialText,
  onSaveScratchpad,
}) => {
  const { colors, isDark } = useTheme();
  const [text, setText] = useState(initialText);
  const [isSaved, setIsSaved] = useState(true);
  const debounceTimerRef = useRef<any>(null);

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  const handleChangeText = (val: string) => {
    setText(val);
    setIsSaved(false);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      onSaveScratchpad(val);
      setIsSaved(true);
    }, 600);
  };

  const handleClear = () => {
    setText('');
    onSaveScratchpad('');
    setIsSaved(true);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? '#261f0d' : '#fffbeb',
          borderColor: isDark ? '#5c4917' : '#fef08a',
        },
      ]}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <StickyNote size={17} color="#eab308" />
          <Text
            style={[
              styles.cardTitle,
              { color: isDark ? '#fde047' : '#854d0e' },
            ]}
          >
            Quick Scratchpad
          </Text>
        </View>

        <View style={styles.rightActions}>
          {isSaved ? (
            <View style={styles.savedPill}>
              <Check size={11} color={colors.textSuccess} />
              <Text style={[styles.savedText, { color: colors.textSuccess }]}>
                Saved
              </Text>
            </View>
          ) : (
            <Text style={[styles.savingText, { color: colors.textTertiary }]}>
              Saving...
            </Text>
          )}

          {text.trim().length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.clearBtn}
              onPress={handleClear}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Trash2 size={13} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Text Area */}
      <TextInput
        style={[styles.textInput, { color: colors.textPrimary }]}
        multiline
        placeholder="Jot down quick thoughts, phone numbers, or grocery items..."
        placeholderTextColor={colors.textTertiary}
        value={text}
        onChangeText={handleChangeText}
        textAlignVertical="top"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  savedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  savedText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  savingText: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  clearBtn: {
    padding: 2,
  },
  textInput: {
    fontSize: 13.5,
    minHeight: 75,
    maxHeight: 160,
    lineHeight: 20,
    padding: 0,
  },
});
