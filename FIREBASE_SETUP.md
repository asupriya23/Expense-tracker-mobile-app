# 🔥 Firebase Setup - Detailed Guide

This guide walks you through setting up Firebase for the SpendTrack app.

## Part 1: Create Firebase Project

### Step 1: Go to Firebase Console
- Navigate to: https://console.firebase.google.com/
- Sign in with your Google account

### Step 2: Create New Project
1. Click **"Add project"** (or "Create a project" if first time)
2. **Project name**: Enter `spendtrack-app` (or your preferred name)
3. Click **Continue**
4. **Google Analytics**: You can disable this for now → Click **Continue**
5. Wait for project creation → Click **Continue**

## Part 2: Register Your Web App

### Step 1: Add Web App
1. In your Firebase project dashboard, find the **"Get started by adding Firebase to your app"** section
2. Click the **</>** icon (Web platform)

### Step 2: Register App
1. **App nickname**: Enter `SpendTrack`
2. **Firebase Hosting**: Leave unchecked
3. Click **Register app**

### Step 3: Copy Configuration
You'll see a code snippet like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  authDomain: "spendtrack-app-xxxxx.firebaseapp.com",
  projectId: "spendtrack-app-xxxxx",
  storageBucket: "spendtrack-app-xxxxx.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};
```

**📋 COPY THIS ENTIRE OBJECT** - you'll paste it into your app in a moment.

4. Click **Continue to console**

## Part 3: Enable Firestore Database

### Step 1: Navigate to Firestore
1. In the left sidebar, look for **"Build"** section
2. Click **"Firestore Database"**

### Step 2: Create Database
1. Click the **"Create database"** button
2. You'll see a modal with security rules options

### Step 3: Choose Security Rules
**Important**: Select **"Start in test mode"**

This sets rules that allow anyone to read/write (perfect for development, but not for production).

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

3. Click **Next**

### Step 4: Choose Location
1. Select the location closest to you (e.g., `us-central`, `europe-west`, `asia-southeast`)
2. **Note**: This cannot be changed later!
3. Click **Enable**

Wait 30-60 seconds for Firestore to be provisioned.

## Part 4: Configure Your App

### Step 1: Open firebaseConfig.ts
In your project, open the file: `firebaseConfig.ts`

### Step 2: Replace Configuration
Replace the placeholder values with your Firebase config:

**BEFORE:**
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

**AFTER** (with your actual values):
```typescript
const firebaseConfig = {
  apiKey: "AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  authDomain: "spendtrack-app-xxxxx.firebaseapp.com",
  projectId: "spendtrack-app-xxxxx",
  storageBucket: "spendtrack-app-xxxxx.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};
```

### Step 3: Save the File
Press `Cmd+S` (Mac) or `Ctrl+S` (Windows/Linux) to save.

## Part 5: Verify Setup

### Check 1: Firestore Console
1. Go back to Firebase Console
2. Click **Firestore Database** in the left sidebar
3. You should see an empty database (no collections yet)
4. ✅ This is correct! Collections will be created automatically when you add your first expense.

### Check 2: Test in App
1. Run your app: `npx expo start`
2. Add an expense
3. Go back to Firestore in Firebase Console
4. Refresh the page
5. ✅ You should now see an `expenses` collection with your data!

## Security Rules (Important!)

### Development Mode (Current)
```
allow read, write: if true;
```
✅ Good for development
❌ Not secure for production

### Production Mode (Future)
When you're ready to deploy, update rules to require authentication:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /expenses/{expenseId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

To update rules:
1. Firestore Database → **Rules** tab
2. Edit the rules
3. Click **Publish**

## Troubleshooting

### Error: "Permission denied"
**Cause**: Firestore security rules are too restrictive

**Fix**:
1. Go to Firestore Database → Rules tab
2. Make sure it shows: `allow read, write: if true;`
3. Click **Publish**

### Error: "Firebase not initialized"
**Cause**: Configuration not set correctly

**Fix**:
1. Check `firebaseConfig.ts` has your actual values (not placeholders)
2. Make sure no quotes or commas are missing
3. Restart Expo: Stop server (Ctrl+C) and run `npx expo start` again

### Error: "Network request failed"
**Cause**: Phone/computer on different networks

**Fix**:
1. Ensure both devices are on the same WiFi
2. Or try: `npx expo start --tunnel`

### Can't find Firebase config again?
1. Go to Firebase Console
2. Click the gear icon (⚙️) next to "Project Overview"
3. Select **Project settings**
4. Scroll down to "Your apps" section
5. You'll see your config under "SDK setup and configuration"

## Database Structure

Your Firestore will automatically create this structure:

```
📦 spendtrack-app (database)
└── 📁 expenses (collection)
    ├── 📄 abc123 (document)
    │   ├── name: "Coffee"
    │   ├── amount: 5.50
    │   ├── category: "Food"
    │   └── timestamp: November 9, 2025 at 8:30:00 AM UTC
    ├── 📄 def456 (document)
    └── 📄 ghi789 (document)
```

Each expense is a document with a unique auto-generated ID.

## Need to Find These Later?

### Firebase Configuration
- Firebase Console → ⚙️ → Project settings → Scroll down

### Firestore Rules
- Firebase Console → Firestore Database → Rules tab

### Firestore Data
- Firebase Console → Firestore Database → Data tab

---

**🎉 Setup Complete! You're ready to build and test your app!**
