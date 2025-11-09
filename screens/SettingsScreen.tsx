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
} from 'react-native';
import { getBudget, setBudget } from '../services/budgetService';
import { useAppContext } from '../AppContext';
import { CURRENCY_NAMES } from '../services/settingsService';

export default function SettingsScreen() {
  const [budget, setBudgetValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { theme, themeMode, currency, currencySymbol, setThemeMode, setCurrency } = useAppContext();

  useEffect(() => {
    loadBudget();
  }, []);

  const loadBudget = async () => {
    try {
      const currentBudget = await getBudget();
      if (currentBudget > 0) {
        setBudgetValue(currentBudget.toString());
      }
    } catch (error) {
      console.error('Error loading budget:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBudget = async () => {
    const budgetNum = parseFloat(budget);
    
    if (isNaN(budgetNum) || budgetNum < 0) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return;
    }

    setSaving(true);
    try {
      await setBudget(budgetNum);
      Alert.alert('Success', 'Monthly budget saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save budget. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleClearBudget = () => {
    Alert.alert(
      'Clear Budget',
      'Are you sure you want to remove your monthly budget?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setSaving(true);
            try {
              await setBudget(0);
              setBudgetValue('');
              Alert.alert('Success', 'Budget cleared');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear budget');
            } finally {
              setSaving(false);
            }
          }
        }
      ]
    );
  };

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
        {/* Budget Section */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Monthly Budget
          </Text>
          <Text style={[styles.sectionDescription, { color: theme.textSecondary }]}>
            Set a monthly spending limit to track your expenses against your budget
          </Text>

          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: theme.text }]}>
              Budget Amount
            </Text>
            <View style={[styles.inputWrapper, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Text style={[styles.currencySymbol, { color: theme.textSecondary }]}>
                {currencySymbol}
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                value={budget}
                onChangeText={setBudgetValue}
                keyboardType="decimal-pad"
                editable={!saving}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: theme.primary }]}
            onPress={handleSaveBudget}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Budget</Text>
            )}
          </TouchableOpacity>

          {budget && parseFloat(budget) > 0 && (
            <TouchableOpacity
              style={[styles.clearButton, { borderColor: theme.danger }]}
              onPress={handleClearBudget}
              disabled={saving}
            >
              <Text style={[styles.clearButtonText, { color: theme.danger }]}>
                Clear Budget
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Theme Section */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            🎨 Appearance
          </Text>
          <Text style={[styles.sectionDescription, { color: theme.textSecondary }]}>
            Choose how the app looks
          </Text>
          
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: theme.border, backgroundColor: theme.background },
                themeMode === 'light' && { borderColor: theme.primary, borderWidth: 2 }
              ]}
              onPress={() => setThemeMode('light')}
            >
              <Text style={styles.optionIcon}>☀️</Text>
              <Text style={[styles.optionText, { color: theme.text }]}>Light</Text>
              {themeMode === 'light' && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: theme.border, backgroundColor: theme.background },
                themeMode === 'dark' && { borderColor: theme.primary, borderWidth: 2 }
              ]}
              onPress={() => setThemeMode('dark')}
            >
              <Text style={styles.optionIcon}>🌙</Text>
              <Text style={[styles.optionText, { color: theme.text }]}>Dark</Text>
              {themeMode === 'dark' && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: theme.border, backgroundColor: theme.background },
                themeMode === 'auto' && { borderColor: theme.primary, borderWidth: 2 }
              ]}
              onPress={() => setThemeMode('auto')}
            >
              <Text style={styles.optionIcon}>📱</Text>
              <Text style={[styles.optionText, { color: theme.text }]}>Auto</Text>
              {themeMode === 'auto' && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          </View>
        </View>

        {/* Currency Section */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            💱 Currency
          </Text>
          <Text style={[styles.sectionDescription, { color: theme.textSecondary }]}>
            Select your preferred currency
          </Text>
          
          <View style={styles.currencyGrid}>
            {(Object.keys(CURRENCY_NAMES) as Array<keyof typeof CURRENCY_NAMES>).map((curr) => (
              <TouchableOpacity
                key={curr}
                style={[
                  styles.currencyButton,
                  { borderColor: theme.border, backgroundColor: theme.background },
                  currency === curr && { borderColor: theme.primary, borderWidth: 2 }
                ]}
                onPress={() => setCurrency(curr)}
              >
                <Text style={styles.currencySymbolLarge}>{currencySymbol === curr ? '✓' : ''}</Text>
                <Text style={[styles.currencyCode, { color: theme.text }]}>{curr}</Text>
                <Text style={[styles.currencyName, { color: theme.textSecondary }]}>
                  {CURRENCY_NAMES[curr]}
                </Text>
                {currency === curr && <Text style={styles.currencyCheck}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Info Section */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            About
          </Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
              Version
            </Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>
              1.0.0
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
              App Name
            </Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>
              SpendTrack
            </Text>
          </View>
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
  section: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '600',
    marginRight: 4,
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 18,
  },
  saveButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  themeInfo: {
    paddingVertical: 12,
  },
  themeText: {
    fontSize: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  infoLabel: {
    fontSize: 16,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  optionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  optionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 18,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  currencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  currencyButton: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  currencySymbolLarge: {
    fontSize: 28,
    marginBottom: 4,
  },
  currencyCode: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  currencyName: {
    fontSize: 11,
    textAlign: 'center',
  },
  currencyCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
  },
});
