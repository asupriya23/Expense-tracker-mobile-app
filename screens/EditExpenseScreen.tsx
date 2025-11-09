import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Animated
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { updateExpense, deleteExpense } from '../services/expenseService';
import { CATEGORIES, getCategoryColor, formatDate, formatTime } from '../constants';
import { suggestCategory, hasCategorySuggestion } from '../utils/categoryAI';

type EditExpenseScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'EditExpense'>;
type EditExpenseScreenRouteProp = RouteProp<RootStackParamList, 'EditExpense'>;

interface Props {
  navigation: EditExpenseScreenNavigationProp;
  route: EditExpenseScreenRouteProp;
}

export default function EditExpenseScreen({ navigation, route }: Props) {
  const { expense } = route.params;
  
  const [name, setName] = useState(expense.name);
  const [amount, setAmount] = useState(expense.amount.toString());
  const [category, setCategory] = useState(expense.category);
  const [description, setDescription] = useState(expense.description || '');
  const [loading, setLoading] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState('');
  const suggestionOpacity = useState(new Animated.Value(0))[0];

  // Smart category suggestion when name changes
  useEffect(() => {
    // Only suggest if name has changed significantly from original
    if (name !== expense.name && name.length >= 3) {
      const suggested = suggestCategory(name);
      const hasSuggestion = hasCategorySuggestion(name);
      
      if (hasSuggestion && suggested !== category) {
        setSuggestedCategory(suggested);
        setShowSuggestion(true);
        
        Animated.timing(suggestionOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      } else {
        setShowSuggestion(false);
        Animated.timing(suggestionOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    } else {
      setShowSuggestion(false);
    }
  }, [name]);

  const handleApplySuggestion = () => {
    setCategory(suggestedCategory);
    setShowSuggestion(false);
    Animated.timing(suggestionOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleUpdate = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter an item name');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await updateExpense(expense.id, name.trim(), amountNum, category, description.trim() || undefined);
      Alert.alert('Success', 'Expense updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update expense. Please try again.');
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await deleteExpense(expense.id);
              Alert.alert('Success', 'Expense deleted successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete expense. Please try again.');
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.formContainer}>
        {/* Expense Date Info */}
        <View style={styles.dateInfo}>
          <Text style={styles.dateLabel}>Created on</Text>
          <Text style={styles.dateText}>
            {formatDate(expense.timestamp)} at {formatTime(expense.timestamp)}
          </Text>
        </View>

        {/* Item Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Item Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Coffee, Bus Ticket"
            value={name}
            onChangeText={setName}
            editable={!loading}
          />
          
          {/* Smart Category Suggestion */}
          {showSuggestion && (
            <Animated.View 
              style={[
                styles.suggestionBanner,
                { opacity: suggestionOpacity }
              ]}
            >
              <View style={styles.suggestionContent}>
                <View style={styles.suggestionLeft}>
                  <Text style={styles.suggestionIcon}>💡</Text>
                  <View>
                    <Text style={styles.suggestionText}>Smart Suggestion</Text>
                    <Text style={styles.suggestionCategory}>
                      Category: <Text style={[styles.suggestionCategoryBold, { color: getCategoryColor(suggestedCategory) }]}>
                        {suggestedCategory}
                      </Text>
                    </Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.suggestionButton}
                  onPress={handleApplySuggestion}
                >
                  <Text style={styles.suggestionButtonText}>Apply</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        </View>

        {/* Amount */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="Add notes about this expense..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            editable={!loading}
          />
        </View>

        {/* Category */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoriesContainer}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              const catColor = getCategoryColor(cat);
              
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    isSelected && { backgroundColor: catColor, borderColor: catColor }
                  ]}
                  onPress={() => !loading && setCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      isSelected && styles.categoryButtonTextActive
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Update Button */}
        <TouchableOpacity
          style={[styles.updateButton, loading && styles.buttonDisabled]}
          onPress={handleUpdate}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.updateButtonText}>Update Expense</Text>
          )}
        </TouchableOpacity>

        {/* Delete Button */}
        <TouchableOpacity
          style={[styles.deleteButton, loading && styles.buttonDisabled]}
          onPress={handleDelete}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.deleteButtonText}>Delete Expense</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  contentContainer: {
    padding: 16,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateInfo: {
    padding: 12,
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  dateLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  descriptionInput: {
    minHeight: 80,
    paddingTop: 12,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDD',
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#F9F9F9',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  updateButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  suggestionBanner: {
    marginTop: 12,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  suggestionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  suggestionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  suggestionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  suggestionText: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '600',
    marginBottom: 2,
  },
  suggestionCategory: {
    fontSize: 14,
    color: '#555',
  },
  suggestionCategoryBold: {
    fontWeight: '700',
    fontSize: 15,
  },
  suggestionButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  suggestionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
