import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import {
  Plus,
  Wallet,
  PiggyBank,
  Check,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Filter,
} from 'lucide-react-native';
import { CategoryExpenseChart } from '../components/CategoryExpenseChart';
import { ExpenseItem } from '../components/ExpenseItem';
import { AddExpenseModal } from '../components/AddExpenseModal';
import { SavingsJarCard } from '../components/SavingsJarCard';
import { DepositWithdrawModal } from '../components/DepositWithdrawModal';
import { AddJarModal } from '../components/AddJarModal';
import { Expense, BudgetConfig, PaymentMethod } from '../types/expense';
import { SavingsJar } from '../types/savings';
import { RADIUS, SPACING } from '../constants/theme';
import { formatINR } from '../utils/formatCurrency';
import { useTheme } from '../context/ThemeContext';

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

  // Budget edit modal
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState(budget.monthlyBudget.toString());

  // Jar deposit/withdraw modal
  const [activeJar, setActiveJar] = useState<SavingsJar | null>(null);
  const [jarModalMode, setJarModalMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [isDepositWithdrawOpen, setIsDepositWithdrawOpen] = useState(false);

  // Filtered expenses
  const filteredExpenses =
    selectedMethodFilter === 'All'
      ? expenses
      : expenses.filter((e) => e.paymentMethod === selectedMethodFilter);

  // Budget calculations
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingBudget = budget.monthlyBudget - totalSpent;
  const isOverBudget = remainingBudget < 0;
  const percentUsed =
    budget.monthlyBudget > 0 ? (totalSpent / budget.monthlyBudget) * 100 : 0;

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

          {/* "+ Add" Button */}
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
                    THIS MONTH'S SPEND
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
            </View>

            {/* 2. Simple Category Breakdown Chart */}
            <CategoryExpenseChart expenses={expenses} />

            {/* 3. Recent Transactions List */}
            <View style={styles.transactionsSection}>
              <View style={styles.txHeaderRow}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Recent Expenses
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

              {filteredExpenses.length === 0 ? (
                <View
                  style={[
                    styles.emptyBox,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.emptyBoxText, { color: colors.textTertiary }]}>
                    No expenses found for {selectedMethodFilter}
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
    gap: SPACING.xl,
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
  transactionsSection: {
    gap: SPACING.md,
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
