import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Share,
  Alert,
} from 'react-native';
import {
  Plus,
  Wallet,
  PiggyBank,
  AlertCircle,
  CheckCircle2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react-native';
import { CategoryExpenseChart } from '../components/CategoryExpenseChart';
import { ExpenseItem } from '../components/ExpenseItem';
import { AddExpenseModal } from '../components/AddExpenseModal';
import { SavingsJarCard } from '../components/SavingsJarCard';
import { DepositWithdrawModal } from '../components/DepositWithdrawModal';
import { AddJarModal } from '../components/AddJarModal';
import { Expense, BudgetConfig, normalizeCategory } from '../types/expense';
import { SavingsJar } from '../types/savings';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';
import { exportExpensesAsCsv } from '../services/storageService';
import {
  getLocalMonthString,
  formatMonthYearLabel,
  shiftMonthYear,
} from '../utils/dateUtils';

interface FinanceScreenProps {
  expenses: Expense[];
  budget: BudgetConfig;
  savingsJars: SavingsJar[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateBudget: (newBudget: BudgetConfig) => void;
  onAddSavingsJar: (jar: Omit<SavingsJar, 'id' | 'currentAmount' | 'history'>) => void;
  onSavingsTransaction: (
    jarId: string,
    amount: number,
    type: 'deposit' | 'withdraw',
    note?: string
  ) => void;
}

export const FinanceScreen: React.FC<FinanceScreenProps> = ({
  expenses,
  budget,
  savingsJars,
  onAddExpense,
  onDeleteExpense,
  onUpdateBudget,
  onAddSavingsJar,
  onSavingsTransaction,
}) => {
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<'expenses' | 'savings'>('expenses');
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddJarOpen, setIsAddJarOpen] = useState(false);
  const [selectedMethodFilter, setSelectedMethodFilter] = useState<string>('All');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string | 'ALL'>(getLocalMonthString());

  // Budget edit modal
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState(budget.monthlyBudget.toString());

  // Jar deposit/withdraw modal
  const [activeJar, setActiveJar] = useState<SavingsJar | null>(null);
  const [jarModalMode, setJarModalMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [isDepositWithdrawOpen, setIsDepositWithdrawOpen] = useState(false);

  // Scope expenses to selected month (or all)
  const monthScopedExpenses = useMemo(() => {
    if (selectedMonth === 'ALL') return expenses;
    return expenses.filter((e) => e.date.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  // Apply payment method, category, and search filters
  const filteredExpenses = useMemo(() => {
    return monthScopedExpenses.filter((e) => {
      if (selectedMethodFilter !== 'All' && e.paymentMethod !== selectedMethodFilter) {
        return false;
      }
      if (
        selectedCategoryFilter &&
        normalizeCategory(e.category) !== selectedCategoryFilter
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          e.title.toLowerCase().includes(q) ||
          (e.notes && e.notes.toLowerCase().includes(q)) ||
          (e.tag && e.tag.toLowerCase().includes(q)) ||
          normalizeCategory(e.category).toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [monthScopedExpenses, selectedMethodFilter, selectedCategoryFilter, searchQuery]);

  // Budget calculations for selected period
  const totalSpent = useMemo(
    () => monthScopedExpenses.reduce((sum, e) => sum + e.amount, 0),
    [monthScopedExpenses]
  );
  const remainingBudget = budget.monthlyBudget - totalSpent;
  const isOverBudget = remainingBudget < 0;
  const percentUsed =
    budget.monthlyBudget > 0 ? (totalSpent / budget.monthlyBudget) * 100 : 0;

  // Compact Payment Method Breakdown
  const paymentSplit = useMemo(() => {
    const split = { UPI: 0, Cash: 0, Card: 0, NetBanking: 0 };
    monthScopedExpenses.forEach((e) => {
      split[e.paymentMethod] = (split[e.paymentMethod] || 0) + e.amount;
    });
    return split;
  }, [monthScopedExpenses]);

  const handleSaveBudget = () => {
    const val = parseFloat(budgetInput);
    if (!isNaN(val) && val > 0) {
      onUpdateBudget({
        monthlyBudget: val,
        monthYear: budget.monthYear,
      });
      setIsBudgetModalOpen(false);
    }
  };

  const handleExportCsv = async () => {
    if (filteredExpenses.length === 0) {
      Alert.alert('Nothing to Export', 'No expenses match the current filter.');
      return;
    }
    try {
      const csv = exportExpensesAsCsv(filteredExpenses);
      await Share.share({
        title: `expenses_${selectedMonth}.csv`,
        message: csv,
      });
    } catch {
      Alert.alert('Export Failed', 'Unable to share CSV export.');
    }
  };

  const handleOpenDeposit = (jar: SavingsJar) => {
    setActiveJar(jar);
    setJarModalMode('deposit');
    setIsDepositWithdrawOpen(true);
  };

  const handleOpenWithdraw = (jar: SavingsJar) => {
    setActiveJar(jar);
    setJarModalMode('withdraw');
    setIsDepositWithdrawOpen(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              Finance Hub
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              Spend, budgets & savings goals in ₹
            </Text>
          </View>

          <View style={styles.headerActions}>
            {activeTab === 'expenses' && (
              <TouchableOpacity
                activeOpacity={0.75}
                style={[
                  styles.csvBtn,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={handleExportCsv}
                accessibilityRole="button"
                accessibilityLabel="Export expenses as CSV"
              >
                <Download size={15} color={colors.textAccent} />
                <Text style={[styles.csvBtnText, { color: colors.textAccent }]}>
                  CSV
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.headerAddBtn, { backgroundColor: colors.textAccent }]}
              onPress={() => {
                if (activeTab === 'expenses') {
                  setIsAddExpenseOpen(true);
                } else {
                  setIsAddJarOpen(true);
                }
              }}
            >
              <Plus size={16} color="#ffffff" strokeWidth={2.5} />
              <Text style={styles.headerAddBtnText}>
                {activeTab === 'expenses' ? 'Add' : 'New Jar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* View Switcher: Expenses vs Savings Jars */}
        <View
          style={[
            styles.segmentBar,
            { backgroundColor: colors.cardSubtle, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.segmentBtn,
              activeTab === 'expenses' && [
                styles.segmentBtnActive,
                { backgroundColor: colors.card },
              ],
            ]}
            onPress={() => setActiveTab('expenses')}
          >
            <Wallet
              size={15}
              color={activeTab === 'expenses' ? colors.textAccent : colors.textTertiary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeTab === 'expenses' ? colors.textPrimary : colors.textSecondary,
                  fontWeight: activeTab === 'expenses' ? '700' : '500',
                },
              ]}
            >
              Expenses & Budget
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.segmentBtn,
              activeTab === 'savings' && [
                styles.segmentBtnActive,
                { backgroundColor: colors.card },
              ],
            ]}
            onPress={() => setActiveTab('savings')}
          >
            <PiggyBank
              size={15}
              color={activeTab === 'savings' ? colors.textAccent : colors.textTertiary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeTab === 'savings' ? colors.textPrimary : colors.textSecondary,
                  fontWeight: activeTab === 'savings' ? '700' : '500',
                },
              ]}
            >
              Savings Jars ({savingsJars.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'expenses' ? (
          <>
            {/* Month Navigator Pill */}
            <View style={styles.monthBar}>
              <View
                style={[
                  styles.monthSwitcher,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.monthArrow}
                  onPress={() =>
                    setSelectedMonth((m) =>
                      m === 'ALL' ? getLocalMonthString() : shiftMonthYear(m, -1)
                    )
                  }
                >
                  <ChevronLeft size={16} color={colors.textPrimary} />
                </TouchableOpacity>

                <Text style={[styles.monthLabel, { color: colors.textPrimary }]}>
                  {selectedMonth === 'ALL'
                    ? 'All Months'
                    : formatMonthYearLabel(selectedMonth)}
                </Text>

                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.monthArrow}
                  onPress={() =>
                    setSelectedMonth((m) =>
                      m === 'ALL' ? getLocalMonthString() : shiftMonthYear(m, 1)
                    )
                  }
                >
                  <ChevronRight size={16} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                style={[
                  styles.allMonthsBtn,
                  {
                    backgroundColor:
                      selectedMonth === 'ALL' ? colors.textAccent : colors.cardSubtle,
                    borderColor:
                      selectedMonth === 'ALL' ? colors.textAccent : colors.border,
                  },
                ]}
                onPress={() =>
                  setSelectedMonth((m) =>
                    m === 'ALL' ? getLocalMonthString() : 'ALL'
                  )
                }
              >
                <Text
                  style={[
                    styles.allMonthsText,
                    {
                      color:
                        selectedMonth === 'ALL' ? '#ffffff' : colors.textSecondary,
                    },
                  ]}
                >
                  {selectedMonth === 'ALL' ? 'This Month' : 'All Time'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* 1. Monthly Budget Progress Card */}
            <View
              style={[
                styles.budgetCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.budgetHeader}>
                <View>
                  <Text style={[styles.budgetLabel, { color: colors.textTertiary }]}>
                    {selectedMonth === 'ALL' ? 'TOTAL SPENT (ALL)' : "MONTH'S SPEND"}
                  </Text>
                  <Text style={[styles.budgetTotalAmount, { color: colors.textPrimary }]}>
                    {formatINR(totalSpent)}
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.editBudgetBtn,
                    { backgroundColor: colors.cardSubtle, borderColor: colors.border },
                  ]}
                  onPress={() => {
                    setBudgetInput(budget.monthlyBudget.toString());
                    setIsBudgetModalOpen(true);
                  }}
                >
                  <Text style={[styles.editBudgetText, { color: colors.textAccent }]}>
                    Limit: {formatINR(budget.monthlyBudget)} ✎
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Progress Bar */}
              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: isDark ? '#1e293b' : '#f1f5f9' },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, Math.max(2, percentUsed))}%`,
                      backgroundColor: isOverBudget
                        ? '#ef4444'
                        : percentUsed >= 80
                        ? '#f59e0b'
                        : colors.textAccent,
                    },
                  ]}
                />
              </View>

              {/* Status Footer */}
              <View style={styles.budgetFooter}>
                <View style={styles.statusPill}>
                  {isOverBudget ? (
                    <AlertCircle size={14} color="#ef4444" />
                  ) : (
                    <CheckCircle2 size={14} color="#16a34a" />
                  )}
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: isOverBudget ? '#ef4444' : '#16a34a' },
                    ]}
                  >
                    {isOverBudget
                      ? `Exceeded limit by ${formatINR(Math.abs(remainingBudget))}`
                      : `${formatINR(remainingBudget)} remaining`}
                  </Text>
                </View>

                <Text style={[styles.percentUsedText, { color: colors.textTertiary }]}>
                  {Math.round(percentUsed)}% of budget
                </Text>
              </View>

              {/* Compact Payment Mode Totals */}
              <View
                style={[
                  styles.paymentSplitRow,
                  { borderTopColor: colors.borderSubtle },
                ]}
              >
                <Text style={[styles.splitItem, { color: colors.textSecondary }]}>
                  UPI: <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{formatINR(paymentSplit.UPI)}</Text>
                </Text>
                <Text style={[styles.splitItem, { color: colors.textSecondary }]}>
                  Cash: <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{formatINR(paymentSplit.Cash)}</Text>
                </Text>
                <Text style={[styles.splitItem, { color: colors.textSecondary }]}>
                  Card: <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{formatINR(paymentSplit.Card)}</Text>
                </Text>
              </View>
            </View>

            {/* 2. Simple Category Breakdown Chart (Interactive tap-to-filter!) */}
            <CategoryExpenseChart
              expenses={monthScopedExpenses}
              selectedCategory={selectedCategoryFilter}
              onSelectCategory={setSelectedCategoryFilter}
            />

            {/* 3. Recent Transactions List */}
            <View style={styles.transactionsSection}>
              <View style={styles.txHeaderRow}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Recent Expenses ({filteredExpenses.length})
                </Text>

                {/* Payment Method Filter Chips */}
                <View style={styles.filterRow}>
                  {['All', 'UPI', 'Cash', 'Card'].map((m) => (
                    <TouchableOpacity
                      key={m}
                      activeOpacity={0.7}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor:
                            selectedMethodFilter === m
                              ? colors.textAccent
                              : colors.cardSubtle,
                        },
                      ]}
                      onPress={() => setSelectedMethodFilter(m)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          {
                            color:
                              selectedMethodFilter === m
                                ? '#ffffff'
                                : colors.textSecondary,
                            fontWeight: selectedMethodFilter === m ? '700' : '500',
                          },
                        ]}
                      >
                        {m}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Search Expenses & Active Category Chip */}
              <View
                style={[
                  styles.searchBar,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Search size={15} color={colors.textTertiary} />
                <TextInput
                  style={[styles.searchInput, { color: colors.textPrimary }]}
                  placeholder="Search expenses, notes or #tags..."
                  placeholderTextColor={colors.textTertiary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <X size={14} color={colors.textTertiary} />
                  </TouchableOpacity>
                )}
              </View>

              {selectedCategoryFilter && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.activeFilterBanner,
                    { backgroundColor: colors.accentSoft, borderColor: colors.textAccent },
                  ]}
                  onPress={() => setSelectedCategoryFilter(null)}
                >
                  <Text style={[styles.activeFilterText, { color: colors.textAccent }]}>
                    Filtered by Category: {selectedCategoryFilter}
                  </Text>
                  <X size={14} color={colors.textAccent} />
                </TouchableOpacity>
              )}

              {filteredExpenses.length === 0 ? (
                <View
                  style={[
                    styles.emptyBox,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.emptyBoxText, { color: colors.textTertiary }]}>
                    No expenses match your filters
                  </Text>
                </View>
              ) : (
                <View style={styles.txList}>
                  {filteredExpenses.map((exp) => (
                    <ExpenseItem
                      key={exp.id}
                      expense={exp}
                      onDelete={onDeleteExpense}
                    />
                  ))}
                </View>
              )}
            </View>
          </>
        ) : (
          /* Savings Jars View */
          <View style={styles.jarsSection}>
            <View style={styles.jarsSummaryRow}>
              <View>
                <Text style={[styles.budgetLabel, { color: colors.textTertiary }]}>
                  TOTAL SAVED ACROSS JARS
                </Text>
                <Text style={[styles.budgetTotalAmount, { color: colors.textPrimary }]}>
                  {formatINR(
                    savingsJars.reduce((sum, j) => sum + j.currentAmount, 0)
                  )}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.addJarBtn, { backgroundColor: colors.textAccent }]}
                onPress={() => setIsAddJarOpen(true)}
              >
                <Plus size={15} color="#ffffff" />
                <Text style={styles.addJarBtnText}>Create Jar</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.jarsList}>
              {savingsJars.map((jar) => (
                <SavingsJarCard
                  key={jar.id}
                  jar={jar}
                  onDeposit={() => handleOpenDeposit(jar)}
                  onWithdraw={() => handleOpenWithdraw(jar)}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Add Expense Modal */}
      <AddExpenseModal
        visible={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onAddExpense={(data) => {
          onAddExpense(data);
          setIsAddExpenseOpen(false);
        }}
      />

      {/* Add Savings Jar Modal */}
      <AddJarModal
        visible={isAddJarOpen}
        onClose={() => setIsAddJarOpen(false)}
        onAddJar={(jar) => {
          onAddSavingsJar(jar);
          setIsAddJarOpen(false);
        }}
      />

      {/* Deposit/Withdraw Modal */}
      {activeJar && (
        <DepositWithdrawModal
          visible={isDepositWithdrawOpen}
          jar={activeJar}
          mode={jarModalMode}
          onClose={() => {
            setIsDepositWithdrawOpen(false);
            setActiveJar(null);
          }}
          onSubmit={(jarId, amount, type, note) => {
            onSavingsTransaction(jarId, amount, type, note);
            setIsDepositWithdrawOpen(false);
            setActiveJar(null);
          }}
        />
      )}

      {/* Edit Budget Limit Modal */}
      <Modal
        visible={isBudgetModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsBudgetModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.budgetModalCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Set Monthly Budget Limit
            </Text>
            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
              Enter your monthly spending limit in ₹ INR
            </Text>

            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSubtle,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              keyboardType="numeric"
              value={budgetInput}
              onChangeText={setBudgetInput}
              placeholder="e.g. 20000"
              placeholderTextColor={colors.textTertiary}
              autoFocus
            />

            <View style={styles.modalBtnsRow}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { backgroundColor: colors.cardSubtle }]}
                onPress={() => setIsBudgetModalOpen(false)}
              >
                <Text style={[styles.modalCancelText, { color: colors.textSecondary }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveBtn, { backgroundColor: colors.textAccent }]}
                onPress={handleSaveBudget}
              >
                <Text style={styles.modalSaveText}>Save Limit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  csvBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 4,
  },
  csvBtnText: {
    fontSize: 12,
    fontWeight: '700',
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
  segmentBar: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: RADIUS.md - 2,
    gap: 6,
  },
  segmentBtnActive: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
  },
  monthBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  monthSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.full,
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 10,
  },
  monthArrow: {
    padding: 4,
  },
  monthLabel: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 74,
    textAlign: 'center',
  },
  allMonthsBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  allMonthsText: {
    fontSize: 12,
    fontWeight: '600',
  },
  budgetCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    gap: SPACING.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  budgetLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  budgetTotalAmount: {
    fontSize: 26,
    fontWeight: '800',
    marginTop: 2,
  },
  editBudgetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  editBudgetText: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusPillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  percentUsedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  paymentSplitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
  },
  splitItem: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  transactionsSection: {
    gap: SPACING.sm + 2,
  },
  txHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 4,
  },
  filterChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  filterChipText: {
    fontSize: 11.5,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 2,
  },
  activeFilterBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  activeFilterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBox: {
    padding: SPACING.xl,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyBoxText: {
    fontSize: 13,
  },
  txList: {
    gap: SPACING.sm,
  },
  jarsSection: {
    gap: SPACING.lg,
  },
  jarsSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addJarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    gap: 4,
  },
  addJarBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  jarsList: {
    gap: SPACING.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  budgetModalCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    gap: SPACING.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalSubtitle: {
    fontSize: 13,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 18,
    fontWeight: '700',
  },
  modalBtnsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalSaveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
