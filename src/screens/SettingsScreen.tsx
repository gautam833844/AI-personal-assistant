import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Share,
  Modal,
} from 'react-native';
import {
  ArrowLeft,
  Sparkles,
  Globe,
  MessageSquare,
  Info,
  Database,
  Download,
  Upload,
  RotateCcw,
  CheckCircle,
  Copy,
  X,
  Sun,
  Moon,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import {
  Profile,
  ProfilePreferences,
  PreferredLanguage,
  ResponseStyle,
} from '../types/profile';
import {
  exportAllDataAsJson,
  importAllDataFromJson,
  saveTasks,
  saveExpenses,
  saveBudget,
  saveSavingsJars,
  saveHabits,
  saveScratchpad,
  saveWhiteboardStrokes,
  saveDailyRoutine,
} from '../services/storageService';
import { INITIAL_SAMPLE_TASKS } from '../data/sampleTasks';
import { INITIAL_SAMPLE_EXPENSES, INITIAL_SAMPLE_BUDGET } from '../data/sampleExpenses';
import { INITIAL_SAMPLE_SAVINGS } from '../data/sampleSavings';
import { INITIAL_SAMPLE_HABITS } from '../data/sampleHabits';
import { INITIAL_DAILY_ROUTINE } from '../data/sampleRoutine';
import { RADIUS, SPACING } from '../constants/theme';
import appConfig from '../../app.json';

interface SettingsScreenProps {
  profile: Profile;
  onBack: () => void;
  onSaveProfile: (updatedProfile: Profile) => void;
  onDataRestored?: () => void;
}

const LANGUAGES: PreferredLanguage[] = ['English', 'Telugu', 'Hindi'];
const RESPONSE_STYLES: ResponseStyle[] = ['Concise', 'Balanced', 'Detailed'];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  profile,
  onBack,
  onSaveProfile,
  onDataRestored,
}) => {
  const { theme, colors, isDark, setTheme } = useTheme();
  const currentPreferences = profile.preferences || {};
  const [assistantName, setAssistantName] = useState(
    currentPreferences.assistantName || 'Atlas'
  );

  // Backup & Import Modals
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportedJson, setExportedJson] = useState('');
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [importInputText, setImportInputText] = useState('');
  const [importStatusMessage, setImportStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setAssistantName(profile.preferences?.assistantName || 'Atlas');
  }, [profile.preferences?.assistantName]);

  const handleUpdatePreference = <K extends keyof ProfilePreferences>(
    key: K,
    value: ProfilePreferences[K]
  ) => {
    const updatedPreferences: ProfilePreferences = {
      ...profile.preferences,
      [key]: value,
    };
    const updatedProfile: Profile = {
      ...profile,
      preferences: updatedPreferences,
    };
    onSaveProfile(updatedProfile);
  };

  const handleAssistantNameBlur = () => {
    const trimmed = assistantName.trim();
    const effectiveName = trimmed || 'Atlas';
    if (effectiveName !== (profile.preferences?.assistantName || 'Atlas')) {
      handleUpdatePreference('assistantName', effectiveName);
    }
  };

  const handleExportBackup = async () => {
    try {
      const json = await exportAllDataAsJson();
      setExportedJson(json);
      setExportModalVisible(true);
    } catch {
      Alert.alert('Export Error', 'Failed to generate backup JSON.');
    }
  };

  const handleShareBackup = async () => {
    try {
      await Share.share({
        title: 'personal_assistant_backup.json',
        message: exportedJson,
      });
    } catch {
      Alert.alert('Share Failed', 'Unable to share backup data.');
    }
  };

  const handleExecuteImport = async () => {
    if (!importInputText.trim()) {
      setImportStatusMessage('Please paste valid JSON backup content.');
      return;
    }

    const result = await importAllDataFromJson(importInputText);
    if (result.success) {
      setImportStatusMessage(null);
      setImportModalVisible(false);
      setImportInputText('');
      Alert.alert('Import Successful', 'All data has been restored from backup!', [
        {
          text: 'OK',
          onPress: () => {
            if (onDataRestored) {
              onDataRestored();
            }
          },
        },
      ]);
    } else {
      setImportStatusMessage(result.message);
    }
  };

  const handleResetToSampleData = () => {
    Alert.alert(
      'Reset to Sample Data',
      'Are you sure you want to reload sample tasks, expenses, savings jars, and habits? Existing data will be reset.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: async () => {
            await Promise.all([
              saveTasks(INITIAL_SAMPLE_TASKS),
              saveExpenses(INITIAL_SAMPLE_EXPENSES),
              saveBudget(INITIAL_SAMPLE_BUDGET),
              saveSavingsJars(INITIAL_SAMPLE_SAVINGS),
              saveHabits(INITIAL_SAMPLE_HABITS),
              saveScratchpad('Quick notes & thoughts...'),
              saveWhiteboardStrokes([]),
              saveDailyRoutine(INITIAL_DAILY_ROUTINE),
            ]);
            Alert.alert('Reset Complete', 'Default sample data has been restored.', [
              {
                text: 'OK',
                onPress: () => {
                  if (onDataRestored) {
                    onDataRestored();
                  }
                },
              },
            ]);
          },
        },
      ]
    );
  };

  const activeLanguage = currentPreferences.preferredLanguage || 'English';
  const activeResponseStyle = currentPreferences.responseStyle || 'Balanced';
  const appName = appConfig?.expo?.name || 'Personal Assistant';
  const appVersion = appConfig?.expo?.version || '1.0.0';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.bgApp }]}
    >
      {/* Header */}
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
            Settings
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Theme, assistant & backup
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* 0. APPEARANCE & THEME */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeaderTitle, { color: colors.textSecondary }]}>
            APPEARANCE & THEME
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                {isDark ? (
                  <Moon size={15} color={colors.textAccent} />
                ) : (
                  <Sun size={15} color={colors.textAccent} />
                )}
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  DISPLAY THEME
                </Text>
              </View>
              <View style={styles.chipsRow}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        theme === 'light' ? colors.accentSoft : colors.cardSubtle,
                      borderColor:
                        theme === 'light' ? colors.textAccent : colors.border,
                    },
                  ]}
                  onPress={() => setTheme('light')}
                  accessibilityRole="button"
                  accessibilityLabel="Switch to Light Theme"
                >
                  <Sun
                    size={14}
                    color={theme === 'light' ? colors.textAccent : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color:
                          theme === 'light' ? colors.textAccent : colors.textSecondary,
                      },
                    ]}
                  >
                    Light Mode
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        theme === 'dark' ? colors.accentSoft : colors.cardSubtle,
                      borderColor:
                        theme === 'dark' ? colors.textAccent : colors.border,
                    },
                  ]}
                  onPress={() => setTheme('dark')}
                  accessibilityRole="button"
                  accessibilityLabel="Switch to Dark Theme"
                >
                  <Moon
                    size={14}
                    color={theme === 'dark' ? colors.textAccent : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color:
                          theme === 'dark' ? colors.textAccent : colors.textSecondary,
                      },
                    ]}
                  >
                    Dark Mode
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.helperText, { color: colors.textTertiary }]}>
                Active theme applies across all screens, cards, modals, and navigation.
              </Text>
            </View>
          </View>
        </View>

        {/* 1. ASSISTANT PREFERENCES */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeaderTitle, { color: colors.textSecondary }]}>
            ASSISTANT PREFERENCES
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {/* Assistant Name */}
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <Sparkles size={15} color={colors.textAccent} />
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  ASSISTANT NAME
                </Text>
              </View>
              <TextInput
                style={[
                  styles.textInput,
                  {
                    borderColor: colors.border,
                    color: colors.textPrimary,
                    backgroundColor: colors.cardSubtle,
                  },
                ]}
                value={assistantName}
                onChangeText={setAssistantName}
                onBlur={handleAssistantNameBlur}
                placeholder="e.g. Atlas"
                placeholderTextColor={colors.textTertiary}
                returnKeyType="done"
              />
              <Text style={[styles.helperText, { color: colors.textTertiary }]}>
                The AI assistant will refer to itself by this name.
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

            {/* Preferred Language */}
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <Globe size={15} color={colors.textAccent} />
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  PREFERRED LANGUAGE
                </Text>
              </View>
              <View style={styles.chipsRow}>
                {LANGUAGES.map((lang) => {
                  const isActive = activeLanguage === lang;
                  return (
                    <TouchableOpacity
                      key={lang}
                      activeOpacity={0.7}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isActive
                            ? colors.accentSoft
                            : colors.cardSubtle,
                          borderColor: isActive ? colors.textAccent : colors.border,
                        },
                      ]}
                      onPress={() => handleUpdatePreference('preferredLanguage', lang)}
                      accessibilityRole="button"
                      accessibilityLabel={`Select ${lang}`}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: isActive ? colors.textAccent : colors.textSecondary,
                          },
                        ]}
                      >
                        {lang}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={[styles.helperText, { color: colors.textTertiary }]}>
                Primary language used for assistant conversations.
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

            {/* Response Style */}
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <MessageSquare size={15} color={colors.textAccent} />
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  RESPONSE STYLE
                </Text>
              </View>
              <View style={styles.chipsRow}>
                {RESPONSE_STYLES.map((style) => {
                  const isActive = activeResponseStyle === style;
                  return (
                    <TouchableOpacity
                      key={style}
                      activeOpacity={0.7}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isActive
                            ? colors.accentSoft
                            : colors.cardSubtle,
                          borderColor: isActive ? colors.textAccent : colors.border,
                        },
                      ]}
                      onPress={() => handleUpdatePreference('responseStyle', style)}
                      accessibilityRole="button"
                      accessibilityLabel={`Select ${style} response style`}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: isActive ? colors.textAccent : colors.textSecondary,
                          },
                        ]}
                      >
                        {style}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={[styles.helperText, { color: colors.textTertiary }]}>
                Controls verbosity and detail of AI answers.
              </Text>
            </View>
          </View>
        </View>

        {/* 2. DATA & BACKUP */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeaderTitle, { color: colors.textSecondary }]}>
            DATA & BACKUP (OFFLINE-FIRST)
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.backupHeaderRow}>
              <View
                style={[styles.backupIconBox, { backgroundColor: colors.accentSoft }]}
              >
                <Database size={18} color={colors.textAccent} />
              </View>
              <View style={styles.backupHeaderText}>
                <Text style={[styles.backupTitle, { color: colors.textPrimary }]}>
                  Local Offline Persistence
                </Text>
                <Text style={[styles.backupSubtitle, { color: colors.textSecondary }]}>
                  100% private on your device. Export or restore your entire database (including Whiteboard) anytime.
                </Text>
              </View>
            </View>

            <View style={styles.actionButtonsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.actionBtn, { backgroundColor: colors.textAccent }]}
                onPress={handleExportBackup}
                accessibilityRole="button"
                accessibilityLabel="Export JSON Backup"
              >
                <Download size={16} color="#ffffff" strokeWidth={2.2} />
                <Text style={styles.actionBtnTextExport}>Export Backup</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.actionBtn,
                  {
                    backgroundColor: colors.cardSubtle,
                    borderWidth: 1,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setImportStatusMessage(null);
                  setImportModalVisible(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Import JSON Backup"
              >
                <Upload size={16} color={colors.textPrimary} strokeWidth={2.2} />
                <Text
                  style={[styles.actionBtnTextImport, { color: colors.textPrimary }]}
                >
                  Import Backup
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.resetRow}
              onPress={handleResetToSampleData}
              accessibilityRole="button"
              accessibilityLabel="Reset to sample data"
            >
              <RotateCcw size={16} color={colors.textTertiary} />
              <Text style={[styles.resetText, { color: colors.textTertiary }]}>
                Reset to Default Sample Data
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. ABOUT */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeaderTitle, { color: colors.textSecondary }]}>
            ABOUT
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.aboutRow}>
              <View
                style={[styles.aboutIconBox, { backgroundColor: colors.cardSubtle }]}
              >
                <Info size={16} color={colors.textSecondary} />
              </View>
              <View style={styles.aboutContent}>
                <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>
                  Application
                </Text>
                <Text style={[styles.aboutValue, { color: colors.textPrimary }]}>
                  {appName}
                </Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

            <View style={styles.aboutRow}>
              <View
                style={[styles.aboutIconBox, { backgroundColor: colors.cardSubtle }]}
              >
                <Sparkles size={16} color={colors.textSecondary} />
              </View>
              <View style={styles.aboutContent}>
                <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>
                  Version
                </Text>
                <Text style={[styles.aboutValue, { color: colors.textPrimary }]}>
                  {appVersion} (Offline-First Edition)
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* EXPORT BACKUP MODAL */}
      <Modal
        visible={exportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setExportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitleWrap}>
                <CheckCircle size={20} color="#16a34a" />
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  JSON Backup Generated
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setExportModalVisible(false)}
                style={styles.closeBtn}
              >
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
              Contains your tasks, expenses, savings jars, habits, notes, and whiteboard sketches in pure JSON.
            </Text>

            <ScrollView style={styles.jsonPreviewBox}>
              <Text style={styles.jsonPreviewText} selectable>
                {exportedJson}
              </Text>
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.modalPrimaryBtn, { backgroundColor: colors.textAccent }]}
                onPress={handleShareBackup}
              >
                <Copy size={16} color="#ffffff" />
                <Text style={styles.modalPrimaryBtnText}>Share / Save JSON</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* IMPORT BACKUP MODAL */}
      <Modal
        visible={importModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setImportModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitleWrap}>
                <Upload size={20} color={colors.textAccent} />
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Import JSON Backup
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setImportModalVisible(false)}
                style={styles.closeBtn}
              >
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
              Paste your exported JSON backup text below to restore your data.
            </Text>

            <TextInput
              style={[
                styles.importTextInput,
                {
                  backgroundColor: colors.cardSubtle,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              multiline
              numberOfLines={8}
              value={importInputText}
              onChangeText={setImportInputText}
              placeholder="Paste JSON backup here..."
              placeholderTextColor={colors.textTertiary}
              textAlignVertical="top"
              autoCapitalize="none"
              autoCorrect={false}
            />

            {importStatusMessage && (
              <Text style={styles.errorMessage}>{importStatusMessage}</Text>
            )}

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={[styles.modalCancelBtn, { backgroundColor: colors.cardSubtle }]}
                onPress={() => setImportModalVisible(false)}
              >
                <Text style={[styles.modalCancelBtnText, { color: colors.textSecondary }]}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.modalPrimaryBtn, { backgroundColor: colors.textAccent }]}
                onPress={handleExecuteImport}
              >
                <CheckCircle size={16} color="#ffffff" />
                <Text style={styles.modalPrimaryBtnText}>Restore Data</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 110,
    gap: SPACING.xl,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14.5,
  },
  helperText: {
    fontSize: 12,
    lineHeight: 16,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
  backupHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  backupIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backupHeaderText: {
    flex: 1,
    gap: 2,
  },
  backupTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  backupSubtitle: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    gap: 6,
  },
  actionBtnTextExport: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  actionBtnTextImport: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  resetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  resetText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  aboutIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aboutContent: {
    flex: 1,
    gap: 2,
  },
  aboutLabel: {
    fontSize: 12,
  },
  aboutValue: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    gap: SPACING.md,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalHeaderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  jsonPreviewBox: {
    maxHeight: 220,
    backgroundColor: '#0f172a',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  jsonPreviewText: {
    color: '#38bdf8',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  importTextInput: {
    minHeight: 140,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 12.5,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  errorMessage: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600',
  },
  modalFooterRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  modalCancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalPrimaryBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    gap: 6,
  },
  modalPrimaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
