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
} from '../services/storageService';
import { INITIAL_SAMPLE_TASKS } from '../data/sampleTasks';
import { INITIAL_SAMPLE_EXPENSES, INITIAL_SAMPLE_BUDGET } from '../data/sampleExpenses';
import { INITIAL_SAMPLE_SAVINGS } from '../data/sampleSavings';
import { INITIAL_SAMPLE_HABITS } from '../data/sampleHabits';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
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
    } catch (error) {
      Alert.alert('Export Error', 'Failed to generate backup JSON.');
    }
  };

  const handleShareBackup = async () => {
    try {
      await Share.share({
        title: 'personal_assistant_backup.json',
        message: exportedJson,
      });
    } catch (error) {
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
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.backBtn}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back to More"
        >
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>App & assistant preferences</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ========================================================================= */}
        {/* 0. APPEARANCE & THEME                                                    */}
        {/* ========================================================================= */}
        <View style={styles.section}>
          <Text style={styles.sectionHeaderTitle}>APPEARANCE & THEME</Text>
          <View style={styles.card}>
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                {isDark ? (
                  <Moon size={15} color={colors.textAccent} />
                ) : (
                  <Sun size={15} color={colors.textAccent} />
                )}
                <Text style={styles.fieldLabel}>DISPLAY THEME</Text>
              </View>
              <View style={styles.chipsRow}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.chip, theme === 'light' && styles.chipActive]}
                  onPress={() => setTheme('light')}
                  accessibilityRole="button"
                  accessibilityLabel="Switch to Light Theme"
                >
                  <Sun size={14} color={theme === 'light' ? colors.textAccent : colors.textSecondary} />
                  <Text style={[styles.chipText, theme === 'light' && styles.chipTextActive]}>
                    Light Mode
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.chip, theme === 'dark' && styles.chipActive]}
                  onPress={() => setTheme('dark')}
                  accessibilityRole="button"
                  accessibilityLabel="Switch to Dark Theme"
                >
                  <Moon size={14} color={theme === 'dark' ? colors.textAccent : colors.textSecondary} />
                  <Text style={[styles.chipText, theme === 'dark' && styles.chipTextActive]}>
                    Dark Mode
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>
                Active theme applies across all screens, cards, modals, and navigation.
              </Text>
            </View>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 1. ASSISTANT PREFERENCES                                                 */}
        {/* ========================================================================= */}
        <View style={styles.section}>
          <Text style={styles.sectionHeaderTitle}>ASSISTANT PREFERENCES</Text>
          <View style={styles.card}>
            {/* Assistant Name */}
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <Sparkles size={15} color={COLORS.textAccent} />
                <Text style={styles.fieldLabel}>ASSISTANT NAME</Text>
              </View>
              <TextInput
                style={styles.textInput}
                value={assistantName}
                onChangeText={setAssistantName}
                onBlur={handleAssistantNameBlur}
                placeholder="e.g. Atlas"
                placeholderTextColor={COLORS.textTertiary}
                returnKeyType="done"
              />
              <Text style={styles.helperText}>
                The AI assistant will refer to itself by this name.
              </Text>
            </View>

            <View style={styles.divider} />

            {/* Preferred Language */}
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <Globe size={15} color={COLORS.textAccent} />
                <Text style={styles.fieldLabel}>PREFERRED LANGUAGE</Text>
              </View>
              <View style={styles.chipsRow}>
                {LANGUAGES.map((lang) => {
                  const isActive = activeLanguage === lang;
                  return (
                    <TouchableOpacity
                      key={lang}
                      activeOpacity={0.7}
                      style={[styles.chip, isActive && styles.chipActive]}
                      onPress={() => handleUpdatePreference('preferredLanguage', lang)}
                      accessibilityRole="button"
                      accessibilityLabel={`Select ${lang}`}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isActive && styles.chipTextActive,
                        ]}
                      >
                        {lang}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={styles.helperText}>
                Primary language used for assistant conversations.
              </Text>
            </View>

            <View style={styles.divider} />

            {/* Response Style */}
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <MessageSquare size={15} color={COLORS.textAccent} />
                <Text style={styles.fieldLabel}>RESPONSE STYLE</Text>
              </View>
              <View style={styles.chipsRow}>
                {RESPONSE_STYLES.map((style) => {
                  const isActive = activeResponseStyle === style;
                  return (
                    <TouchableOpacity
                      key={style}
                      activeOpacity={0.7}
                      style={[styles.chip, isActive && styles.chipActive]}
                      onPress={() => handleUpdatePreference('responseStyle', style)}
                      accessibilityRole="button"
                      accessibilityLabel={`Select ${style} response style`}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isActive && styles.chipTextActive,
                        ]}
                      >
                        {style}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={styles.helperText}>
                Controls verbosity and detail of AI answers.
              </Text>
            </View>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 2. DATA & BACKUP (OFFLINE PERSISTENCE)                                  */}
        {/* ========================================================================= */}
        <View style={styles.section}>
          <Text style={styles.sectionHeaderTitle}>DATA & BACKUP (OFFLINE-FIRST)</Text>
          <View style={styles.card}>
            <View style={styles.backupHeaderRow}>
              <View style={styles.backupIconBox}>
                <Database size={18} color={COLORS.textAccent} />
              </View>
              <View style={styles.backupHeaderText}>
                <Text style={styles.backupTitle}>Local Offline Persistence</Text>
                <Text style={styles.backupSubtitle}>
                  100% private on your device. Export or restore your entire database anytime.
                </Text>
              </View>
            </View>

            <View style={styles.actionButtonsRow}>
              {/* 1-Click Export */}
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.actionBtn, styles.actionBtnExport]}
                onPress={handleExportBackup}
                accessibilityRole="button"
                accessibilityLabel="Export JSON Backup"
              >
                <Download size={16} color="#ffffff" strokeWidth={2.2} />
                <Text style={styles.actionBtnTextExport}>Export Backup</Text>
              </TouchableOpacity>

              {/* Import Backup */}
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.actionBtn, styles.actionBtnImport]}
                onPress={() => {
                  setImportStatusMessage(null);
                  setImportModalVisible(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Import JSON Backup"
              >
                <Upload size={16} color={COLORS.textPrimary} strokeWidth={2.2} />
                <Text style={styles.actionBtnTextImport}>Import Backup</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            {/* Reset to sample data */}
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.resetRow}
              onPress={handleResetToSampleData}
              accessibilityRole="button"
              accessibilityLabel="Reset to sample data"
            >
              <RotateCcw size={16} color={COLORS.textTertiary} />
              <Text style={styles.resetText}>Reset to Default Sample Data</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 3. ABOUT                                                                 */}
        {/* ========================================================================= */}
        <View style={styles.section}>
          <Text style={styles.sectionHeaderTitle}>ABOUT</Text>
          <View style={styles.card}>
            <View style={styles.aboutRow}>
              <View style={styles.aboutIconBox}>
                <Info size={16} color={COLORS.textSecondary} />
              </View>
              <View style={styles.aboutContent}>
                <Text style={styles.aboutLabel}>Application</Text>
                <Text style={styles.aboutValue}>{appName}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.aboutRow}>
              <View style={styles.aboutIconBox}>
                <Sparkles size={16} color={COLORS.textSecondary} />
              </View>
              <View style={styles.aboutContent}>
                <Text style={styles.aboutLabel}>Version</Text>
                <Text style={styles.aboutValue}>{appVersion} (Offline-First Edition)</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* ========================================================================= */}
      {/* EXPORT BACKUP MODAL                                                      */}
      {/* ========================================================================= */}
      <Modal
        visible={exportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setExportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitleWrap}>
                <CheckCircle size={20} color="#16a34a" />
                <Text style={styles.modalTitle}>JSON Backup Generated</Text>
              </View>
              <TouchableOpacity
                onPress={() => setExportModalVisible(false)}
                style={styles.closeBtn}
              >
                <X size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Contains all your tasks, expenses, savings jars, habits, and notes in pure JSON format.
            </Text>

            <ScrollView style={styles.jsonPreviewBox}>
              <Text style={styles.jsonPreviewText} selectable>
                {exportedJson}
              </Text>
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalPrimaryBtn}
                onPress={handleShareBackup}
              >
                <Copy size={16} color="#ffffff" />
                <Text style={styles.modalPrimaryBtnText}>Share / Save JSON</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* IMPORT BACKUP MODAL                                                      */}
      {/* ========================================================================= */}
      <Modal
        visible={importModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setImportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitleWrap}>
                <Upload size={20} color={COLORS.textAccent} />
                <Text style={styles.modalTitle}>Import JSON Backup</Text>
              </View>
              <TouchableOpacity
                onPress={() => setImportModalVisible(false)}
                style={styles.closeBtn}
              >
                <X size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Paste your exported JSON backup text below to restore your data.
            </Text>

            <TextInput
              style={styles.importTextInput}
              multiline
              numberOfLines={8}
              value={importInputText}
              onChangeText={setImportInputText}
              placeholder="Paste JSON backup here..."
              placeholderTextColor={COLORS.textTertiary}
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
                style={styles.modalCancelBtn}
                onPress={() => setImportModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalPrimaryBtn}
                onPress={handleExecuteImport}
              >
                <CheckCircle size={16} color="#ffffff" />
                <Text style={styles.modalPrimaryBtnText}>Restore Data</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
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
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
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
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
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
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14.5,
    color: COLORS.textPrimary,
    backgroundColor: '#fafbfc',
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textTertiary,
    lineHeight: 16,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.textAccent,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.textAccent,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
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
    backgroundColor: COLORS.accentSoft,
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
    color: COLORS.textPrimary,
  },
  backupSubtitle: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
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
  actionBtnExport: {
    backgroundColor: COLORS.textAccent,
  },
  actionBtnImport: {
    backgroundColor: COLORS.cardSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionBtnTextExport: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  actionBtnTextImport: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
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
    color: COLORS.textTertiary,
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
    backgroundColor: COLORS.cardSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aboutContent: {
    flex: 1,
    gap: 2,
  },
  aboutLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  aboutValue: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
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
    color: COLORS.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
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
    backgroundColor: '#fafbfc',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 12.5,
    color: COLORS.textPrimary,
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
    backgroundColor: COLORS.cardSubtle,
  },
  modalCancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modalPrimaryBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.textAccent,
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
