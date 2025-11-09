import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme, Theme } from './theme';
import { getSettings, saveSettings, AppSettings, CURRENCY_SYMBOLS } from './services/settingsService';

interface AppContextType {
  theme: Theme;
  themeMode: 'light' | 'dark' | 'auto';
  currency: AppSettings['currency'];
  currencySymbol: string;
  setThemeMode: (mode: 'light' | 'dark' | 'auto') => Promise<void>;
  setCurrency: (currency: AppSettings['currency']) => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<'light' | 'dark' | 'auto'>('auto');
  const [currency, setCurrencyState] = useState<AppSettings['currency']>('USD');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const settings = await getSettings();
    setThemeModeState(settings.theme);
    setCurrencyState(settings.currency);
  };

  const setThemeMode = async (mode: 'light' | 'dark' | 'auto') => {
    setThemeModeState(mode);
    const settings = await getSettings();
    await saveSettings({ ...settings, theme: mode });
  };

  const setCurrency = async (newCurrency: AppSettings['currency']) => {
    setCurrencyState(newCurrency);
    const settings = await getSettings();
    await saveSettings({ ...settings, currency: newCurrency });
  };

  const refreshSettings = async () => {
    await loadSettings();
  };

  // Determine which theme to use
  const getTheme = (): Theme => {
    if (themeMode === 'auto') {
      return systemColorScheme === 'dark' ? darkTheme : lightTheme;
    }
    return themeMode === 'dark' ? darkTheme : lightTheme;
  };

  const value: AppContextType = {
    theme: getTheme(),
    themeMode,
    currency,
    currencySymbol: CURRENCY_SYMBOLS[currency],
    setThemeMode,
    setCurrency,
    refreshSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
