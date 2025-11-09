import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const SETTINGS_DOC_ID = 'user_settings';

export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  currency: 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY' | 'AUD' | 'CAD';
}

export const CURRENCY_SYMBOLS: Record<AppSettings['currency'], string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  AUD: 'A$',
  CAD: 'C$',
};

export const CURRENCY_NAMES: Record<AppSettings['currency'], string> = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  INR: 'Indian Rupee',
  JPY: 'Japanese Yen',
  AUD: 'Australian Dollar',
  CAD: 'Canadian Dollar',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'auto',
  currency: 'USD',
};

export const getSettings = async (): Promise<AppSettings> => {
  try {
    const docRef = doc(db, 'settings', SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data() as AppSettings;
    }
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = async (settings: AppSettings): Promise<void> => {
  try {
    const docRef = doc(db, 'settings', SETTINGS_DOC_ID);
    await setDoc(docRef, settings);
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};

export const updateTheme = async (theme: AppSettings['theme']): Promise<void> => {
  const currentSettings = await getSettings();
  await saveSettings({ ...currentSettings, theme });
};

export const updateCurrency = async (currency: AppSettings['currency']): Promise<void> => {
  const currentSettings = await getSettings();
  await saveSettings({ ...currentSettings, currency });
};
