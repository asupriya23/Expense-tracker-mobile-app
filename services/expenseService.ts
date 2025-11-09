import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Expense } from '../types';

const EXPENSES_COLLECTION = 'expenses';

// Create: Add a new expense
export const addExpense = async (
  name: string, 
  amount: number, 
  category: string,
  description?: string
): Promise<string> => {
  try {
    const expenseData: any = {
      name,
      amount,
      category,
      timestamp: Timestamp.now()
    };
    
    // Only add description if provided
    if (description) {
      expenseData.description = description;
    }
    
    const docRef = await addDoc(collection(db, EXPENSES_COLLECTION), expenseData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding expense:', error);
    throw error;
  }
};

// Read: Get all expenses (one-time fetch)
export const getAllExpenses = async (): Promise<Expense[]> => {
  try {
    const q = query(
      collection(db, EXPENSES_COLLECTION), 
      orderBy('timestamp', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      name: doc.data().name,
      amount: doc.data().amount,
      category: doc.data().category,
      timestamp: doc.data().timestamp.toDate()
    }));
  } catch (error) {
    console.error('Error getting expenses:', error);
    throw error;
  }
};

// Read: Real-time listener for expenses
export const subscribeToExpenses = (
  callback: (expenses: Expense[]) => void
): (() => void) => {
  const q = query(
    collection(db, EXPENSES_COLLECTION), 
    orderBy('timestamp', 'desc')
  );
  
  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const expenses: Expense[] = querySnapshot.docs.map(doc => ({
      id: doc.id,
      name: doc.data().name,
      amount: doc.data().amount,
      category: doc.data().category,
      timestamp: doc.data().timestamp.toDate(),
      description: doc.data().description
    }));
    callback(expenses);
  }, (error) => {
    console.error('Error listening to expenses:', error);
  });
  
  return unsubscribe;
};

// Update: Edit an existing expense
export const updateExpense = async (
  id: string,
  name: string,
  amount: number,
  category: string,
  description?: string
): Promise<void> => {
  try {
    const expenseRef = doc(db, EXPENSES_COLLECTION, id);
    const updateData: any = {
      name,
      amount,
      category
    };
    
    // Add description to update if provided, or explicitly remove it if empty
    if (description !== undefined) {
      updateData.description = description || null;
    }
    
    await updateDoc(expenseRef, updateData);
  } catch (error) {
    console.error('Error updating expense:', error);
    throw error;
  }
};

// Delete: Remove an expense
export const deleteExpense = async (id: string): Promise<void> => {
  try {
    const expenseRef = doc(db, EXPENSES_COLLECTION, id);
    await deleteDoc(expenseRef);
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
};
