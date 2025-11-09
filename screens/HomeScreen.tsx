import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Modal,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList, Expense } from '../types';
import { subscribeToExpenses } from '../services/expenseService';
import { getBudget } from '../services/budgetService';
import { 
  getCategoryColor, 
  formatDate, 
  formatTime,
  isThisWeek,
  isThisMonth,
  CATEGORIES
} from '../constants';
import { useAppContext } from '../AppContext';
import { formatCurrency } from '../utils/currency';
import { exportToCSV } from '../services/exportService';
import { Alert } from 'react-native';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

type FilterType = 'all' | 'week' | 'month' | 'custom' | string; // string for category

export default function HomeScreen({ navigation }: Props) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const { theme, currencySymbol } = useAppContext();

  useEffect(() => {
    // Subscribe to real-time updates
    const unsubscribe = subscribeToExpenses((updatedExpenses) => {
      setExpenses(updatedExpenses);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  // Reload budget whenever screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadBudget();
    }, [])
  );

  const loadBudget = async () => {
    const budget = await getBudget();
    setMonthlyBudget(budget);
  };

  const getFilteredExpenses = (): Expense[] => {
    if (filterType === 'all') return expenses;
    if (filterType === 'week') return expenses.filter(e => isThisWeek(e.timestamp));
    if (filterType === 'month') return expenses.filter(e => isThisMonth(e.timestamp));
    if (filterType === 'custom' && customStartDate && customEndDate) {
      return expenses.filter(e => {
        const expenseDate = new Date(e.timestamp);
        const start = new Date(customStartDate);
        const end = new Date(customEndDate);
        // Set times to start and end of day for accurate comparison
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        return expenseDate >= start && expenseDate <= end;
      });
    }
    // Category filter
    return expenses.filter(e => e.category === filterType);
  };

  const calculateTotal = (expenseList: Expense[] = expenses): number => {
    return expenseList.reduce((sum, expense) => sum + expense.amount, 0);
  };

  const calculateWeeklyTotal = (): number => {
    return calculateTotal(expenses.filter(e => isThisWeek(e.timestamp)));
  };

  const calculateMonthlyTotal = (): number => {
    return calculateTotal(expenses.filter(e => isThisMonth(e.timestamp)));
  };

  const handleExpensePress = (expense: Expense) => {
    navigation.navigate('EditExpense', { expense });
  };

  const handleExport = async () => {
    try {
      if (filteredExpenses.length === 0) {
        Alert.alert('No Data', 'There are no expenses to export.');
        return;
      }

      const exportStart = filterType === 'custom' ? customStartDate : undefined;
      const exportEnd = filterType === 'custom' ? customEndDate : undefined;

      await exportToCSV(filteredExpenses, currencySymbol, exportStart || undefined, exportEnd || undefined);
      
      Alert.alert(
        'Export Successful', 
        `Exported ${filteredExpenses.length} expense(s). The data has been shared.`
      );
    } catch (error: any) {
      if (error.message !== 'Export cancelled') {
        Alert.alert('Export Failed', 'Failed to export expenses. Please try again.');
      }
    }
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => {
    const categoryColor = getCategoryColor(item.category);
    
    return (
      <TouchableOpacity 
        style={[styles.expenseItem, { backgroundColor: theme.card }]}
        onPress={() => handleExpensePress(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.categoryIndicator, { backgroundColor: categoryColor }]} />
        <View style={styles.expenseInfo}>
          <Text style={[styles.expenseName, { color: theme.text }]}>{item.name}</Text>
          <View style={styles.metaRow}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20' }]}>
              <Text style={[styles.categoryText, { color: categoryColor }]}>
                {item.category}
              </Text>
            </View>
            <Text style={[styles.expenseDate, { color: theme.textSecondary }]}>
              {formatDate(item.timestamp)} • {formatTime(item.timestamp)}
            </Text>
          </View>
        </View>
        <Text style={[styles.expenseAmount, { color: theme.text }]}>{formatCurrency(item.amount, currencySymbol)}</Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const filteredExpenses = getFilteredExpenses();
  const getFilterLabel = (): string => {
    if (filterType === 'all') return 'All Expenses';
    if (filterType === 'week') return 'This Week';
    if (filterType === 'month') return 'This Month';
    if (filterType === 'custom' && customStartDate && customEndDate) {
      const startStr = customStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const endStr = customEndDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return `${startStr} - ${endStr}`;
    }
    return filterType;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Fixed Header Section */}
      <View style={[styles.headerSection, { backgroundColor: theme.background }]}>
        {/* Summary Cards */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.summaryScroll}
          contentContainerStyle={styles.summaryScrollContent}
        >
          <View style={[styles.summaryCard, { backgroundColor: theme.primary }]}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(calculateTotal(), currencySymbol)}</Text>
            <Text style={styles.summarySubtext}>{expenses.length} expenses</Text>
          </View>
          
          <View style={[styles.summaryCard, { backgroundColor: theme.success }]}>
            <Text style={styles.summaryLabel}>This Week</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(calculateWeeklyTotal(), currencySymbol)}</Text>
            <Text style={styles.summarySubtext}>
              {expenses.filter(e => isThisWeek(e.timestamp)).length} expenses
            </Text>
          </View>
          
          <View style={[styles.summaryCard, { backgroundColor: theme.warning }]}>
            <Text style={styles.summaryLabel}>This Month</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(calculateMonthlyTotal(), currencySymbol)}</Text>
            <Text style={styles.summarySubtext}>
              {expenses.filter(e => isThisMonth(e.timestamp)).length} expenses
            </Text>
          </View>
        </ScrollView>

        {/* Budget Progress Bar */}
        {monthlyBudget > 0 && (
          <View style={[styles.budgetCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.budgetHeader}>
              <Text style={[styles.budgetTitle, { color: theme.text }]}>Monthly Budget</Text>
              <Text style={[styles.budgetAmount, { color: theme.text }]}>
                {formatCurrency(calculateMonthlyTotal(), currencySymbol)} / {formatCurrency(monthlyBudget, currencySymbol)}
              </Text>
            </View>
            <View style={[styles.progressBarBackground, { backgroundColor: theme.border }]}>
              <View 
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min((calculateMonthlyTotal() / monthlyBudget) * 100, 100)}%`,
                    backgroundColor: calculateMonthlyTotal() > monthlyBudget ? theme.danger : theme.success
                  }
                ]}
              />
            </View>
            <Text style={[styles.budgetSubtext, { color: theme.textSecondary }]}>
              {calculateMonthlyTotal() > monthlyBudget
                ? `Over budget by ${formatCurrency(calculateMonthlyTotal() - monthlyBudget, currencySymbol)}`
                : `${formatCurrency(monthlyBudget - calculateMonthlyTotal(), currencySymbol)} remaining`
              }
            </Text>
          </View>
        )}

        {/* Filter Bar */}
        <View style={[styles.filterBar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
          <Text style={[styles.filterLabel, { color: theme.text }]}>{getFilterLabel()}</Text>
          <View style={styles.filterActions}>
            <TouchableOpacity 
              style={[styles.exportButton, { backgroundColor: theme.success }]}
              onPress={handleExport}
            >
              <Text style={styles.filterButtonText}>📤 Export</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.filterButton, { backgroundColor: theme.primary }]}
              onPress={() => setShowFilterModal(true)}
            >
              <Text style={styles.filterButtonText}>Filter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Expenses List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : filteredExpenses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            {filterType === 'all' ? 'No expenses yet' : 'No expenses found'}
          </Text>
          <Text style={[styles.emptySubText, { color: theme.textSecondary }]}>
            {filterType === 'all' ? 'Tap + to add your first expense' : 'Try a different filter'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredExpenses}
          renderItem={renderExpenseItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Filter Expenses</Text>
            
            <TouchableOpacity
              style={[
                styles.filterOption,
                { backgroundColor: theme.background },
                filterType === 'all' && { backgroundColor: theme.primary }
              ]}
              onPress={() => { setFilterType('all'); setShowFilterModal(false); }}
            >
              <Text style={[
                styles.filterOptionText,
                { color: theme.text },
                filterType === 'all' && styles.filterOptionTextActive
              ]}>
                All Expenses
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterOption,
                { backgroundColor: theme.background },
                filterType === 'week' && { backgroundColor: theme.primary }
              ]}
              onPress={() => { setFilterType('week'); setShowFilterModal(false); }}
            >
              <Text style={[
                styles.filterOptionText,
                { color: theme.text },
                filterType === 'week' && styles.filterOptionTextActive
              ]}>
                This Week
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterOption,
                { backgroundColor: theme.background },
                filterType === 'month' && { backgroundColor: theme.primary }
              ]}
              onPress={() => { setFilterType('month'); setShowFilterModal(false); }}
            >
              <Text style={[
                styles.filterOptionText,
                { color: theme.text },
                filterType === 'month' && styles.filterOptionTextActive
              ]}>
                This Month
              </Text>
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>Custom Date Range</Text>

            {/* Date Range Picker */}
            <View style={styles.dateRangeContainer}>
              <View style={styles.datePickerRow}>
                <Text style={[styles.dateLabel, { color: theme.text }]}>From:</Text>
                <TouchableOpacity
                  style={[styles.dateButton, { backgroundColor: theme.background, borderColor: theme.border }]}
                  onPress={() => setShowStartDatePicker(true)}
                >
                  <Text style={[styles.dateButtonText, { color: theme.text }]}>
                    {customStartDate ? customStartDate.toLocaleDateString() : 'Select Date'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.datePickerRow}>
                <Text style={[styles.dateLabel, { color: theme.text }]}>To:</Text>
                <TouchableOpacity
                  style={[styles.dateButton, { backgroundColor: theme.background, borderColor: theme.border }]}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Text style={[styles.dateButtonText, { color: theme.text }]}>
                    {customEndDate ? customEndDate.toLocaleDateString() : 'Select Date'}
                  </Text>
                </TouchableOpacity>
              </View>

              {customStartDate && customEndDate && (
                <TouchableOpacity
                  style={[styles.applyDateRangeButton, { backgroundColor: theme.primary }]}
                  onPress={() => { setFilterType('custom'); setShowFilterModal(false); }}
                >
                  <Text style={styles.applyDateRangeButtonText}>Apply Date Range</Text>
                </TouchableOpacity>
              )}

              {(customStartDate || customEndDate) && (
                <TouchableOpacity
                  style={[styles.clearDateRangeButton, { borderColor: theme.danger }]}
                  onPress={() => { 
                    setCustomStartDate(null); 
                    setCustomEndDate(null);
                    if (filterType === 'custom') setFilterType('all');
                  }}
                >
                  <Text style={[styles.clearDateRangeButtonText, { color: theme.danger }]}>Clear Dates</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>By Category</Text>

            {CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.filterOption,
                  { backgroundColor: theme.background },
                  filterType === category && { backgroundColor: theme.primary }
                ]}
                onPress={() => { setFilterType(category); setShowFilterModal(false); }}
              >
                <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(category) }]} />
                <Text style={[
                  styles.filterOptionText,
                  { color: theme.text },
                  filterType === category && styles.filterOptionTextActive
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.closeButton, { backgroundColor: theme.background }]}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={[styles.closeButtonText, { color: theme.textSecondary }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Date Pickers */}
      {showStartDatePicker && (
        <DateTimePicker
          value={customStartDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            setShowStartDatePicker(Platform.OS === 'ios');
            if (selectedDate) {
              setCustomStartDate(selectedDate);
            }
          }}
        />
      )}

      {showEndDatePicker && (
        <DateTimePicker
          value={customEndDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            setShowEndDatePicker(Platform.OS === 'ios');
            if (selectedDate) {
              setCustomEndDate(selectedDate);
            }
          }}
          minimumDate={customStartDate || undefined}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddExpense')}
        activeOpacity={0.8}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSection: {
    // Fixed header that stays at top
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryScroll: {
    maxHeight: 140,
  },
  summaryScrollContent: {
    padding: 16,
    paddingRight: 8,
  },
  summaryCard: {
    width: 160,
    padding: 20,
    borderRadius: 16,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
    opacity: 0.9,
  },
  summaryAmount: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  summarySubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
  },
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  filterActions: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  exportButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  filterButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingLeft: 0,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  categoryIndicator: {
    width: 4,
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
  },
  expenseInfo: {
    flex: 1,
    marginLeft: 12,
  },
  expenseName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  expenseDate: {
    fontSize: 12,
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
    marginRight: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#BBB',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 8,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  filterOptionActive: {
    // Removed - using inline styles with theme
  },
  filterOptionText: {
    fontSize: 16,
  },
  filterOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  closeButton: {
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  budgetCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  budgetAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetSubtext: {
    fontSize: 12,
    textAlign: 'center',
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
  },
  dateRangeContainer: {
    marginVertical: 12,
  },
  datePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    width: 50,
  },
  dateButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  dateButtonText: {
    fontSize: 14,
  },
  applyDateRangeButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  applyDateRangeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  clearDateRangeButton: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
  },
  clearDateRangeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
