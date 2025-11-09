import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { Expense } from '../types';
import { subscribeToExpenses } from '../services/expenseService';
import { getCategoryColor, isThisWeek, CATEGORIES } from '../constants';
import { useAppContext } from '../AppContext';
import { formatCurrency } from '../utils/currency';

const screenWidth = Dimensions.get('window').width;

type PeriodFilter = 'thisMonth' | 'lastMonth' | 'custom';

export default function ReportsScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('thisMonth');
  const [customDate, setCustomDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const { theme, currencySymbol } = useAppContext();

  useEffect(() => {
    const unsubscribe = subscribeToExpenses((updatedExpenses) => {
      setExpenses(updatedExpenses);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Filter expenses based on selected period
  const getFilteredExpenses = (): Expense[] => {
    const now = new Date();
    
    if (periodFilter === 'thisMonth') {
      return expenses.filter(e => {
        const expenseDate = new Date(e.timestamp);
        return expenseDate.getMonth() === now.getMonth() && 
               expenseDate.getFullYear() === now.getFullYear();
      });
    }
    
    if (periodFilter === 'lastMonth') {
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return expenses.filter(e => {
        const expenseDate = new Date(e.timestamp);
        return expenseDate.getMonth() === lastMonth.getMonth() && 
               expenseDate.getFullYear() === lastMonth.getFullYear();
      });
    }
    
    if (periodFilter === 'custom') {
      return expenses.filter(e => {
        const expenseDate = new Date(e.timestamp);
        return expenseDate.getMonth() === customDate.getMonth() && 
               expenseDate.getFullYear() === customDate.getFullYear();
      });
    }
    
    return expenses;
  };

  // Calculate spending by category
  const getCategoryData = () => {
    const filteredExpenses = getFilteredExpenses();
    const categoryTotals: { [key: string]: number } = {};
    
    CATEGORIES.forEach(cat => {
      categoryTotals[cat] = 0;
    });
    
    filteredExpenses.forEach(expense => {
      if (categoryTotals[expense.category] !== undefined) {
        categoryTotals[expense.category] += expense.amount;
      }
    });

    return CATEGORIES.filter(cat => categoryTotals[cat] > 0).map(category => ({
      name: category,
      amount: categoryTotals[category],
      color: getCategoryColor(category),
      legendFontColor: theme.text,
      legendFontSize: 12,
    }));
  };

  // Calculate spending by day for the selected month
  const getDailyDataForMonth = () => {
    const filteredExpenses = getFilteredExpenses();
    const referenceDate = periodFilter === 'custom' ? customDate : 
                         periodFilter === 'lastMonth' ? new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1) :
                         new Date();
    
    const daysInMonth = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 0).getDate();
    const dailyTotals: { [key: string]: number } = {};
    
    // Initialize all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), day);
      const dateStr = date.getDate().toString();
      dailyTotals[dateStr] = 0;
    }
    
    // Sum expenses for each day
    filteredExpenses.forEach(expense => {
      const expenseDate = new Date(expense.timestamp);
      const dateStr = expenseDate.getDate().toString();
      if (dailyTotals[dateStr] !== undefined) {
        dailyTotals[dateStr] += expense.amount;
      }
    });

    // Show only every 3rd day label to avoid crowding
    const labels = Object.keys(dailyTotals).filter((_, index) => index % 3 === 0);
    
    return {
      labels: labels,
      datasets: [{
        data: Object.values(dailyTotals).length > 0 ? Object.values(dailyTotals) : [0]
      }]
    };
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setCustomDate(selectedDate);
      setPeriodFilter('custom');
    }
  };

  const getPeriodLabel = (): string => {
    if (periodFilter === 'thisMonth') return 'This Month';
    if (periodFilter === 'lastMonth') return 'Last Month';
    return customDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const categoryData = getCategoryData();
  const dailyData = getDailyDataForMonth();
  const filteredExpenses = getFilteredExpenses();
  const totalSpent = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        {/* Period Filter */}
        <View style={[styles.filterCard, { backgroundColor: theme.card }]}>
          <Text style={[styles.filterTitle, { color: theme.text }]}>Period</Text>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                periodFilter === 'thisMonth' && { backgroundColor: theme.primary },
                periodFilter !== 'thisMonth' && { borderColor: theme.border, borderWidth: 1 }
              ]}
              onPress={() => setPeriodFilter('thisMonth')}
            >
              <Text style={[
                styles.filterButtonText,
                periodFilter === 'thisMonth' ? { color: '#FFFFFF' } : { color: theme.text }
              ]}>
                This Month
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.filterButton,
                periodFilter === 'lastMonth' && { backgroundColor: theme.primary },
                periodFilter !== 'lastMonth' && { borderColor: theme.border, borderWidth: 1 }
              ]}
              onPress={() => setPeriodFilter('lastMonth')}
            >
              <Text style={[
                styles.filterButtonText,
                periodFilter === 'lastMonth' ? { color: '#FFFFFF' } : { color: theme.text }
              ]}>
                Last Month
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.filterButton,
                periodFilter === 'custom' && { backgroundColor: theme.primary },
                periodFilter !== 'custom' && { borderColor: theme.border, borderWidth: 1 }
              ]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[
                styles.filterButtonText,
                periodFilter === 'custom' ? { color: '#FFFFFF' } : { color: theme.text }
              ]}>
                📅 {periodFilter === 'custom' ? getPeriodLabel() : 'Pick Month'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Picker Modal */}
        {showDatePicker && (
          Platform.OS === 'ios' ? (
            <Modal
              visible={showDatePicker}
              transparent={true}
              animationType="slide"
            >
              <View style={styles.modalOverlay}>
                <View style={[styles.datePickerContainer, { backgroundColor: theme.card }]}>
                  <View style={styles.modalHeader}>
                    <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                      <Text style={[styles.modalButton, { color: theme.primary }]}>Done</Text>
                    </TouchableOpacity>
                  </View>
                  <DateTimePicker
                    value={customDate}
                    mode="date"
                    display="spinner"
                    onChange={handleDateChange}
                    style={{ backgroundColor: theme.card }}
                  />
                </View>
              </View>
            </Modal>
          ) : (
            <DateTimePicker
              value={customDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )
        )}

        {/* Header Stats */}
        <View style={[styles.statsCard, { backgroundColor: theme.card }]}>
          <Text style={[styles.statsTitle, { color: theme.text }]}>
            {getPeriodLabel()} Expenses
          </Text>
          <Text style={[styles.statsAmount, { color: theme.primary }]}>
            {formatCurrency(totalSpent, currencySymbol)}
          </Text>
          <Text style={[styles.statsSubtext, { color: theme.textSecondary }]}>
            {filteredExpenses.length} transactions
          </Text>
        </View>

        {/* Pie Chart - Spending by Category */}
        {categoryData.length > 0 ? (
          <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.chartTitle, { color: theme.text }]}>
              Spending by Category
            </Text>
            <PieChart
              data={categoryData}
              width={screenWidth - 64}
              height={220}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
              }}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>
        ) : (
          <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No expense data yet
            </Text>
          </View>
        )}

        {/* Bar Chart - Daily Spending for Selected Month */}
        {dailyData.datasets[0].data.some((v: number) => v > 0) ? (
          <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.chartTitle, { color: theme.text }]}>
              Daily Spending - {getPeriodLabel()}
            </Text>
            <BarChart
              data={dailyData}
              width={screenWidth - 64}
              height={220}
              yAxisLabel={currencySymbol}
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: theme.card,
                backgroundGradientFrom: theme.card,
                backgroundGradientTo: theme.card,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
                labelColor: (opacity = 1) => theme.textSecondary,
                style: {
                  borderRadius: 16,
                },
                propsForLabels: {
                  fontSize: 10,
                },
              }}
              style={styles.chart}
            />
          </View>
        ) : (
          <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No expenses in {getPeriodLabel()}
            </Text>
          </View>
        )}

        {/* Category Breakdown List */}
        <View style={[styles.breakdownCard, { backgroundColor: theme.card }]}>
          <Text style={[styles.chartTitle, { color: theme.text }]}>
            Category Breakdown
          </Text>
          {categoryData.map((item, index) => {
            const percentage = ((item.amount / totalSpent) * 100).toFixed(1);
            return (
              <View key={index} style={styles.breakdownItem}>
                <View style={styles.breakdownLeft}>
                  <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                  <Text style={[styles.breakdownCategory, { color: theme.text }]}>
                    {item.name}
                  </Text>
                </View>
                <View style={styles.breakdownRight}>
                  <Text style={[styles.breakdownAmount, { color: theme.text }]}>
                    ${item.amount.toFixed(2)}
                  </Text>
                  <Text style={[styles.breakdownPercent, { color: theme.textSecondary }]}>
                    {percentage}%
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  statsCard: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 16,
    marginBottom: 8,
  },
  statsAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statsSubtext: {
    fontSize: 14,
  },
  chartCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
  },
  breakdownCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  breakdownCategory: {
    fontSize: 16,
    fontWeight: '500',
  },
  breakdownRight: {
    alignItems: 'flex-end',
  },
  breakdownAmount: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  breakdownPercent: {
    fontSize: 12,
  },
  filterCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  datePickerContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalButton: {
    fontSize: 17,
    fontWeight: '600',
  },
});
