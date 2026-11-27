import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Pin } from 'lucide-react-native';
import { Note } from '../types/note';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onTogglePin?: (id: string) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onPress,
  onTogglePin,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: note.pinned ? colors.textAccent : colors.border,
        },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Note: ${note.title}`}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {note.title}
        </Text>
        {onTogglePin ? (
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.pinBtn,
              note.pinned && {
                backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : colors.accentSoft,
              },
            ]}
            onPress={(e) => {
              e.stopPropagation();
              onTogglePin(note.id);
            }}
            accessibilityRole="button"
            accessibilityLabel={note.pinned ? 'Unpin note' : 'Pin note'}
          >
            <Pin
              size={14}
              color={note.pinned ? colors.textAccent : colors.textTertiary}
              fill={note.pinned ? colors.textAccent : 'transparent'}
            />
          </TouchableOpacity>
        ) : note.pinned ? (
          <Pin size={14} color={colors.textAccent} fill={colors.textAccent} />
        ) : null}
      </View>

      <Text
        style={[styles.contentPreview, { color: colors.textSecondary }]}
        numberOfLines={2}
      >
        {note.content}
      </Text>

      <View style={styles.footerRow}>
        <Text style={[styles.dateText, { color: colors.textTertiary }]}>
          {note.updatedAt || note.createdAt}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  pinBtn: {
    padding: 4,
    borderRadius: RADIUS.full,
  },
  contentPreview: {
    fontSize: 14,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingTop: 2,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
