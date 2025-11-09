import { Share, Platform } from 'react-native';
import { Expense } from '../types';

export const exportToCSV = async (
  expenses: Expense[],
  currencySymbol: string,
  startDate?: Date,
  endDate?: Date
): Promise<void> => {
  try {
    // Create CSV header
    const header = 'Date,Name,Amount,Category,Description\n';
    
    // Create CSV rows
    const rows = expenses.map(expense => {
      const date = new Date(expense.timestamp).toLocaleDateString();
      const name = `"${expense.name.replace(/"/g, '""')}"`;  // Escape quotes
      const amount = `${currencySymbol}${expense.amount.toFixed(2)}`;
      const category = expense.category;
      const description = expense.description 
        ? `"${expense.description.replace(/"/g, '""')}"` 
        : '';
      
      return `${date},${name},${amount},${category},${description}`;
    }).join('\n');
    
    // Combine header and rows
    const csvContent = header + rows;
    
    // Generate filename with date range
    let filename = 'expenses';
    if (startDate && endDate) {
      const startStr = startDate.toISOString().split('T')[0];
      const endStr = endDate.toISOString().split('T')[0];
      filename = `expenses_${startStr}_to_${endStr}`;
    } else {
      const dateStr = new Date().toISOString().split('T')[0];
      filename = `expenses_${dateStr}`;
    }
    filename += '.csv';
    
    // Use React Native Share API (works in Expo Go)
    const result = await Share.share({
      message: Platform.OS === 'ios' ? csvContent : `${filename}\n\n${csvContent}`,
      title: `Export Expenses - ${filename}`,
    });
    
    if (result.action === Share.sharedAction) {
      // Shared successfully
      return;
    } else if (result.action === Share.dismissedAction) {
      // Dismissed
      throw new Error('Export cancelled');
    }
    
  } catch (error: any) {
    if (error.message === 'Export cancelled') {
      throw error;
    }
    console.error('Error exporting to CSV:', error);
    throw error;
  }
};

export const generateExpenseSummary = (expenses: Expense[]): string => {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const count = expenses.length;
  const categories = [...new Set(expenses.map(e => e.category))];
  
  return `Total: ${count} expenses, Amount: ${total.toFixed(2)}, Categories: ${categories.join(', ')}`;
};
