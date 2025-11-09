import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const SETTINGS_COLLECTION = 'settings';
const BUDGET_DOC = 'budget';

export interface BudgetSettings {
  monthlyBudget: number;
  lastUpdated: Date;
}

// Get monthly budget
export const getBudget = async (): Promise<number> => {
  try {
    const budgetRef = doc(db, SETTINGS_COLLECTION, BUDGET_DOC);
    const budgetDoc = await getDoc(budgetRef);
    
    if (budgetDoc.exists()) {
      const data = budgetDoc.data();
      return data.monthlyBudget || 0;
    }
    return 0;
  } catch (error) {
    console.error('Error getting budget:', error);
    return 0;
  }
};

// Set monthly budget
export const setBudget = async (amount: number): Promise<void> => {
  try {
    const budgetRef = doc(db, SETTINGS_COLLECTION, BUDGET_DOC);
    await setDoc(budgetRef, {
      monthlyBudget: amount,
      lastUpdated: new Date()
    });
  } catch (error) {
    console.error('Error setting budget:', error);
    throw error;
  }
};

// Subscribe to budget changes
export const subscribeToBudget = (
  callback: (budget: number) => void
): (() => void) => {
  // For simplicity, we'll use polling instead of real-time subscription
  // You can implement onSnapshot if needed
  const interval = setInterval(async () => {
    const budget = await getBudget();
    callback(budget);
  }, 5000); // Check every 5 seconds
  
  // Initial fetch
  getBudget().then(callback);
  
  return () => clearInterval(interval);
};
