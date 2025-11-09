export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  timestamp: Date;
  description?: string; // Optional description for expense details
}

export type RootStackParamList = {
  Home: undefined;
  AddExpense: undefined;
  EditExpense: { expense: Expense };
  Reports: undefined;
  Settings: undefined;
};
