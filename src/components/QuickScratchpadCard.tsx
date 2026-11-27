import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { StickyNote, Check, Trash2 } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface QuickScratchpadCardProps {
  initialText: string;
  onSaveScratchpad: (text: string) => void;
}

export const QuickScratchpadCard: React.FC<QuickScratchpadCardProps> = ({
  initialText,
  onSaveScratchpad,
}) => {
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
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <StickyNote size={17} color="#eab308" />
          <Text style={styles.cardTitle}>Quick Scratchpad</Text>
        </View>

        <View style={styles.rightActions}>
          {isSaved ? (
            <View style={styles.savedPill}>
              <Check size={11} color="#16a34a" />
              <Text style={styles.savedText}>Saved</Text>
            </View>
          ) : (
            <Text style={styles.savingText}>Saving...</Text>
          )}

          {text.trim().length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.clearBtn}
              onPress={handleClear}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Trash2 size={13} color={COLORS.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Text Area */}
      <TextInput
        style={styles.textInput}
        multiline
        placeholder="Jot down quick thoughts, phone numbers, or grocery items..."
        placeholderTextColor={COLORS.textTertiary}
        value={text}
        onChangeText={handleChangeText}
        textAlignVertical="top"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fffbeb', // Subtle warm yellow sticky-note tint
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: '#fef08a',
    shadowColor: COLORS.textPrimary,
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
    color: '#854d0e',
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
    color: '#16a34a',
  },
  savingText: {
    fontSize: 10.5,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  clearBtn: {
    padding: 2,
  },
  textInput: {
    fontSize: 13.5,
    color: COLORS.textPrimary,
    minHeight: 65,
    maxHeight: 140,
    lineHeight: 20,
    padding: 0,
  },
});
