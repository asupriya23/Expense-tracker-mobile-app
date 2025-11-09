import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { db } from './firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';

// Temporary test component to verify Firebase connection
export default function App() {
  const [status, setStatus] = useState('Testing Firebase connection...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const testFirebase = async () => {
      try {
        console.log('Testing Firebase connection...');
        setStatus('Connecting to Firestore...');
        
        // Try to access the expenses collection
        const expensesRef = collection(db, 'expenses');
        const snapshot = await getDocs(expensesRef);
        
        setStatus(`✅ Firebase Connected! Found ${snapshot.size} expenses`);
        console.log('Firebase connection successful!');
      } catch (err: any) {
        console.error('Firebase error:', err);
        setError(err.message || 'Unknown error');
        setStatus('❌ Firebase connection failed');
      }
    };

    testFirebase();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <Text style={styles.title}>SpendTrack - Debug Mode</Text>
      <Text style={styles.status}>{status}</Text>
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Error Details:</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      {!error && status.includes('Testing') && <ActivityIndicator size="large" color="#007AFF" />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#007AFF',
  },
  status: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  errorBox: {
    backgroundColor: '#FFE5E5',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    width: '100%',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#D32F2F',
  },
});
