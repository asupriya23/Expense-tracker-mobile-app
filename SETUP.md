# 🚀 Quick Start Guide for SpendTrack

## Before You Begin - Firebase Setup (5 minutes)

### 1. Create Firebase Project
- Go to https://console.firebase.google.com/
- Click "Add project" or "Create a project"
- Enter project name: **spendtrack-app** (or your choice)
- Click Continue → Continue → Create project

### 2. Register Your App
- In your new Firebase project, click the **</>** (web) icon
- Register app with nickname: **SpendTrack**
- **Copy the config object** - you'll need this!

### 3. Enable Firestore Database
- In left sidebar, click **Firestore Database** (under Build)
- Click **Create database**
- Choose **"Start in test mode"** (important!)
- Select closest location → Enable

### 4. Configure Your App
Open `firebaseConfig.ts` and paste your config:

```typescript
const firebaseConfig = {
  apiKey: "AIza...",              // ← Replace with YOUR values
  authDomain: "your-app.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456:web:abc123"
};
```

## Running the App (2 minutes)

### 1. Install Dependencies (first time only)
```bash
npm install
```

### 2. Start the App
```bash
npx expo start
```

### 3. Open on Your Phone
- Install **Expo Go** from App Store/Play Store
- **iOS**: Open Camera app → Scan QR code → Tap notification
- **Android**: Open Expo Go → Scan QR code

**🎉 That's it! Your app should now be running on your phone!**

---

## Testing the Features

### Test 1: Add an Expense
1. Tap the blue **+** button
2. Enter: "Coffee" / "$5.50" / Category: "Food"
3. Tap "Save Expense"
4. ✅ Should see it appear on home screen instantly

### Test 2: View Total
- The blue header shows total spent
- ✅ Should show $5.50

### Test 3: Edit an Expense
1. Tap the "Coffee" expense
2. Change amount to "$6.00"
3. Tap "Update Expense"
4. ✅ Total should update to $6.00

### Test 4: Delete an Expense
1. Tap the expense again
2. Tap red "Delete Expense" button
3. Confirm deletion
4. ✅ Expense removed, total back to $0.00

---

## Common Issues & Fixes

### ❌ "Permission denied" error
**Fix**: Make sure Firestore is in **test mode**
- Firebase Console → Firestore → Rules tab
- Should say: `allow read, write: if true;`

### ❌ Can't connect to Expo
**Fix**: Ensure same WiFi network
- Phone and computer must be on the same network
- Try: `npx expo start --tunnel` (slower but works across networks)

### ❌ App shows blank screen
**Fix**: Check firebaseConfig.ts
- Make sure you replaced ALL placeholder values
- Check browser console for errors

---

## File Structure Overview

```
📁 expense-tracker/
├── 📱 App.tsx                    # Navigation setup
├── 🔥 firebaseConfig.ts          # ← CONFIGURE THIS FIRST!
├── 📋 types.ts                   # TypeScript definitions
├── 📂 screens/
│   ├── HomeScreen.tsx           # Main list view
│   ├── AddExpenseScreen.tsx     # Add new expense
│   └── EditExpenseScreen.tsx    # Edit/Delete expense
└── 📂 services/
    └── expenseService.ts        # Firebase CRUD operations
```

---

## Demo Script for Presentation

1. **Show Empty State**: "This is SpendTrack - a real-time expense tracker"
2. **Add First Expense**: "Let me add my morning coffee - $5.50"
3. **Show Real-time**: "Notice the total updates instantly"
4. **Add More**: Add 2-3 more expenses in different categories
5. **Edit**: "I can tap any expense to edit it"
6. **Delete**: "And easily remove expenses I don't need"
7. **Highlight**: "All data syncs in real-time with Firebase"

---

## Need Help?

Check the main `README.md` for detailed documentation.

**Happy tracking! 💰📱**
