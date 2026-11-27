import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Plus, Search, ArrowLeft, X } from 'lucide-react-native';
import { NoteCard } from '../components/NoteCard';
import { NoteEditorModal } from '../components/NoteEditorModal';
import { Note } from '../types/note';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface NotesScreenProps {
  onBack: () => void;
  notes: Note[];
  onSaveNote: (
    noteData: { title: string; content: string; pinned: boolean },
    existingNoteId?: string
  ) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export const NotesScreen: React.FC<NotesScreenProps> = ({
  onBack,
  notes,
  onSaveNote,
  onDeleteNote,
  onTogglePin,
}) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const handleEditorSave = (noteData: {
    title: string;
    content: string;
    pinned: boolean;
  }) => {
    onSaveNote(noteData, selectedNote?.id);
    setSelectedNote(null);
  };

  const handleEditorDelete = (id: string) => {
    onDeleteNote(id);
    setSelectedNote(null);
  };

  const filteredNotes = notes.filter((n) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(query) ||
      n.content.toLowerCase().includes(query)
    );
  });

  const pinnedNotes = filteredNotes.filter((n) => n.pinned);
  const otherNotes = filteredNotes.filter((n) => !n.pinned);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.backBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back to More"
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Notes
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Search size={16} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search notes..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearBtn}
            >
              <X size={14} color={colors.textTertiary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Pinned Notes Section */}
        {pinnedNotes.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              PINNED
            </Text>
            <View style={styles.notesGrid}>
              {pinnedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onPress={() => {
                    setSelectedNote(note);
                    setIsEditorOpen(true);
                  }}
                  onTogglePin={onTogglePin}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* All/Other Notes Section */}
        <View style={styles.section}>
          {pinnedNotes.length > 0 ? (
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              OTHER NOTES
            </Text>
          ) : null}

          {otherNotes.length > 0 ? (
            <View style={styles.notesGrid}>
              {otherNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onPress={() => {
                    setSelectedNote(note);
                    setIsEditorOpen(true);
                  }}
                  onTogglePin={onTogglePin}
                />
              ))}
            </View>
          ) : pinnedNotes.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                {searchQuery ? 'No notes found' : 'No notes yet. Tap + to create one.'}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Floating Action Button (+) */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.fab,
          { backgroundColor: colors.textAccent, shadowColor: colors.textAccent },
        ]}
        onPress={() => {
          setSelectedNote(null);
          setIsEditorOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel="Create new note"
      >
        <Plus size={24} color="#ffffff" strokeWidth={2.5} />
      </TouchableOpacity>

      {/* Note Editor Modal */}
      <NoteEditorModal
        visible={isEditorOpen}
        initialNote={selectedNote}
        onClose={() => {
          setIsEditorOpen(false);
          setSelectedNote(null);
        }}
        onSave={handleEditorSave}
        onDelete={handleEditorDelete}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
    gap: SPACING.md,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  searchWrapper: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xs,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  clearBtn: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 110,
    gap: SPACING.lg,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  notesGrid: {
    gap: SPACING.md,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    right: SPACING.xl,
    bottom: 84,
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
});
