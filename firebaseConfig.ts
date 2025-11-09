import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// TODO: Replace with your Firebase project configuration
// You can get this from Firebase Console > Project Settings > General > Your apps > Firebase SDK snippet > Config
const firebaseConfig = {
 apiKey: "AIzaSyAHjMj_TKbg96Ss5CBZbEdMamT3_N2VFrA",
  authDomain: "expense-app-66d50.firebaseapp.com",
  projectId: "expense-app-66d50",
  storageBucket: "expense-app-66d50.firebasestorage.app",
  messagingSenderId: "133839972913",
  appId: "1:133839972913:web:1d57740900aaf980170310"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
