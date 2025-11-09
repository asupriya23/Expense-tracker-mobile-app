# SpendTrack - Expense Tracker Mobile App 📱💰

A beautiful, full-stack cross-platform mobile application built with **React Native** and **Expo** that allows users to track their daily expenses with real-time synchronization using **Firebase Firestore**.

## ✨ Features

- ✅ **Create** - Add new expenses with name, amount, and category
- ✅ **Read** - View all expenses in real-time with total summary
- ✅ **Update** - Edit existing expense details
- ✅ **Delete** - Remove expenses with confirmation
- ✅ **Real-time Sync** - Changes appear instantly across all devices
- ✅ **Clean UI** - Modern, intuitive interface with smooth animations
- ✅ **Categories** - Organize expenses by Food, Transport, Utilities, Entertainment, Shopping, Health, and Other

## 🛠️ Technology Stack

- **Framework**: React Native with Expo (managed workflow)
- **Language**: TypeScript
- **Backend**: Firebase Firestore (NoSQL real-time database)
- **Navigation**: React Navigation (Native Stack)
- **Platform**: iOS & Android (cross-platform)

## 📋 Prerequisites

Before running this app, make sure you have:

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **Expo Go** app on your phone:
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Android Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
3. **Firebase Account** - [Create one here](https://firebase.google.com/)

## 🚀 Setup Instructions

### Step 1: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** and create a new project (e.g., "spendtrack-app")
3. Once created, click on the **web icon** (</>) to add a web app
4. Register your app with a nickname (e.g., "SpendTrack")
5. Copy the `firebaseConfig` object shown
6. In Firebase Console, go to **Firestore Database** (in Build menu)
7. Click **"Create database"**
8. Choose **"Start in test mode"** (for development)
9. Select your preferred location and click **"Enable"**

### Step 2: Configure the App

1. Open `firebaseConfig.ts` in the project root
2. Replace the placeholder values with your Firebase configuration:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Run the App

```bash
npx expo start
```

This will:
- Start the Expo development server
- Display a QR code in your terminal
- Open a browser window with the Expo Developer Tools

### Step 5: Test on Your Device

1. Open the **Expo Go** app on your phone
2. **iOS**: Scan the QR code with your Camera app
3. **Android**: Scan the QR code using the Expo Go app
4. The app will load and launch on your device!

## 📱 How to Use

### Adding an Expense
1. Tap the **+** button (bottom-right)
2. Enter item name (e.g., "Coffee")
3. Enter amount (e.g., "5.00")
4. Select a category
5. Tap **"Save Expense"**

### Viewing Expenses
- The home screen shows all expenses in reverse chronological order
- Total spent is displayed at the top
- Real-time updates appear automatically

### Editing an Expense
1. Tap any expense from the list
2. Modify the details
3. Tap **"Update Expense"**

### Deleting an Expense
1. Tap the expense you want to delete
2. Tap **"Delete Expense"** button
3. Confirm deletion

## 📁 Project Structure

```
expense-tracker/
├── App.tsx                      # Main app with navigation setup
├── firebaseConfig.ts            # Firebase configuration
├── types.ts                     # TypeScript interfaces
├── screens/
│   ├── HomeScreen.tsx          # Main screen with expense list
│   ├── AddExpenseScreen.tsx    # Form to add new expense
│   └── EditExpenseScreen.tsx   # Form to edit/delete expense
├── services/
│   └── expenseService.ts       # Firebase CRUD operations
├── package.json
└── README.md
```

## 🔧 Key Components

### Firebase Service (`services/expenseService.ts`)
- `addExpense()` - Create new expense
- `getAllExpenses()` - Fetch all expenses
- `subscribeToExpenses()` - Real-time listener
- `updateExpense()` - Update existing expense
- `deleteExpense()` - Remove expense

### Data Model
```typescript
interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  timestamp: Date;
}
```

## 🎨 Features Highlight

- **Real-time Updates**: Uses Firestore's `onSnapshot()` for live data
- **Clean Architecture**: Separation of concerns with services layer
- **Type Safety**: Full TypeScript implementation
- **Error Handling**: Proper validation and user feedback
- **Responsive Design**: Works on all screen sizes
- **Cross-platform**: Single codebase for iOS and Android

## 🐛 Troubleshooting

### Firestore Permission Denied
If you see permission errors, make sure your Firestore rules allow read/write:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```
**Note**: This is for development only. In production, implement proper authentication and security rules.

### Expo Go Connection Issues
- Make sure your phone and computer are on the same WiFi network
- Try restarting the Expo development server
- Clear Expo Go cache (shake phone → "Reload")

## 📝 Notes

- This is a **development build** using Expo Go's managed workflow
- No native code compilation required
- Perfect for demos and rapid prototyping
- Can be built as a standalone app using `expo build` or EAS Build for production

## 🎓 Learning Outcomes

This project demonstrates:
- Full-stack mobile development with React Native
- Real-time database integration with Firestore
- Complete CRUD operations
- Navigation in mobile apps
- TypeScript in React Native
- Firebase SDK integration with Expo

## 📄 License

This project is open source and available for educational purposes.

---

**Built with ❤️ using React Native, Expo, and Firebase**
