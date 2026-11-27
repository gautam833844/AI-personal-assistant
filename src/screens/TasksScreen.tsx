import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Plus, ChevronDown, ChevronUp, Search, X } from 'lucide-react-native';
import { TaskItem } from '../components/TaskItem';
import { AddTaskModal } from '../components/AddTaskModal';
import { Task } from '../types/task';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface TasksScreenProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onAddTask: (newTaskData: Omit<Task, 'id' | 'completed'>) => void;
  onDeleteTask?: (id: string) => void;
}

export const TasksScreen: React.FC<TasksScreenProps> = ({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}) => {
  const { colors } = useTheme();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCompletedExpanded, setIsCompletedExpanded] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Collect dynamic tags present across tasks + defaults
  const availableTags = useMemo(() => {
    const defaults = ['#college', '#bills', '#work', '#personal'];
    const dynamic = new Set<string>(defaults);
    tasks.forEach((t) => {
      t.tags?.forEach((tag) => dynamic.add(tag));
    });
    return ['All', ...Array.from(dynamic)];
  }, [tasks]);

  // Filter tasks by search & selected tag
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesTag =
        selectedTag === 'All' || (t.tags && t.tags.includes(selectedTag));
      if (!matchesTag) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.tags && t.tags.some((tag) => tag.toLowerCase().includes(q)))
      );
    });
  }, [tasks, selectedTag, searchQuery]);

  const todayPendingTasks = filteredTasks.filter(
    (t) => t.dateCategory === 'today' && !t.completed
  );
  const upcomingPendingTasks = filteredTasks.filter(
    (t) => t.dateCategory === 'upcoming' && !t.completed
  );
  const completedTasks = filteredTasks.filter((t) => t.completed);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Header */}
        <View style={styles.headerRow}>
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              Tasks
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              {todayPendingTasks.length + upcomingPendingTasks.length} pending ·{' '}
              {completedTasks.length} done
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.headerAddBtn, { backgroundColor: colors.textAccent }]}
            onPress={() => setIsAddModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Add new task"
          >
            <Plus size={16} color="#ffffff" strokeWidth={2.5} />
            <Text style={styles.headerAddBtnText}>New Task</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Search size={16} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search tasks or #tags..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={15} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Tag Filters */}
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tagFiltersRow}
          >
            {availableTags.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <TouchableOpacity
                  key={tag}
                  activeOpacity={0.7}
                  style={[
                    styles.tagFilterChip,
                    {
                      backgroundColor: isSelected ? colors.textAccent : colors.card,
                      borderColor: isSelected ? colors.textAccent : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedTag(tag)}
                >
                  <Text
                    style={[
                      styles.tagFilterText,
                      {
                        color: isSelected ? '#ffffff' : colors.textSecondary,
                        fontWeight: isSelected ? '700' : '600',
                      },
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 2. Today Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            TODAY
          </Text>
          {todayPendingTasks.length > 0 ? (
            <View style={styles.taskList}>
              {todayPendingTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={onToggleTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </View>
          ) : (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                No pending tasks for today
              </Text>
            </View>
          )}
        </View>

        {/* 3. Upcoming Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            UPCOMING
          </Text>
          {upcomingPendingTasks.length > 0 ? (
            <View style={styles.taskList}>
              {upcomingPendingTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={onToggleTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </View>
          ) : (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                No upcoming tasks
              </Text>
            </View>
          )}
        </View>

        {/* 4. Completed Section */}
        {completedTasks.length > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.completedHeader}
              onPress={() => setIsCompletedExpanded((prev) => !prev)}
            >
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                COMPLETED ({completedTasks.length})
              </Text>
              {isCompletedExpanded ? (
                <ChevronUp size={16} color={colors.textSecondary} />
              ) : (
                <ChevronDown size={16} color={colors.textSecondary} />
              )}
            </TouchableOpacity>

            {isCompletedExpanded && (
              <View style={styles.taskList}>
                {completedTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={onToggleTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button (+) */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.fab,
          { backgroundColor: colors.textAccent, shadowColor: colors.textAccent },
        ]}
        onPress={() => setIsAddModalOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Add new task"
      >
        <Plus size={24} color="#ffffff" strokeWidth={2.5} />
      </TouchableOpacity>

      {/* Add Task Modal */}
      <AddTaskModal
        visible={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTask={onAddTask}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 110,
    gap: SPACING.lg + 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
  },
  header: {
    gap: 3,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
  },
  headerSubtitle: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
    gap: 4,
  },
  headerAddBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 2,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  taskList: {
    gap: SPACING.sm,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13.5,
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
  filterBar: {
    marginVertical: -SPACING.xs,
  },
  tagFiltersRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  tagFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  tagFilterText: {
    fontSize: 12,
  },
});
