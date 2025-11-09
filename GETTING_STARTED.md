# 🎯 First-Time Setup Guide
## Complete walkthrough for absolute beginners

Follow these steps **in order**. Each step should take just a few minutes.

---

## ⏱️ Time Required: ~15 minutes total

- Step 1-2: 5 minutes (Firebase setup)
- Step 3-4: 5 minutes (App configuration)
- Step 5-6: 5 minutes (Testing)

---

## Step 1: Create Firebase Project (5 minutes)

### 1.1 Go to Firebase
1. Open your web browser
2. Go to: **https://console.firebase.google.com/**
3. Sign in with your Google account

### 1.2 Create New Project
1. Click the **"Add project"** button (big blue button)
2. **Project name**: Type `spendtrack-app`
3. Click **"Continue"**
4. **Google Analytics**: Toggle OFF (we don't need it)
5. Click **"Create project"**
6. Wait 30 seconds for it to create
7. Click **"Continue"** when it says "Your new project is ready"

### 1.3 Register Web App
1. You're now in your project dashboard
2. Look for: **"Get started by adding Firebase to your app"**
3. Click the **</>** icon (it says "Web" when you hover)
4. **App nickname**: Type `SpendTrack`
5. **Do NOT** check "Also set up Firebase Hosting"
6. Click **"Register app"**

### 1.4 Copy Your Configuration
You'll see code that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyAbc123...",
  authDomain: "spendtrack-app-xyz.firebaseapp.com",
  projectId: "spendtrack-app-xyz",
  storageBucket: "spendtrack-app-xyz.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

**🚨 IMPORTANT: Copy this entire block!**
- Select all the text from `{` to `}`
- Copy it (Cmd+C on Mac, Ctrl+C on Windows)
- Paste it in a note temporarily

7. Click **"Continue to console"**

---

## Step 2: Enable Firestore Database (3 minutes)

### 2.1 Navigate to Firestore
1. Look at the **left sidebar**
2. Find the section called **"Build"**
3. Click **"Firestore Database"**

### 2.2 Create Database
1. Click the **"Create database"** button (center of screen)
2. A modal popup appears

### 2.3 Set Security Rules
**IMPORTANT**: Choose **"Start in test mode"**
- This is the SECOND radio button option
- It should say: "Good for getting started..."
- Click **"Next"**

### 2.4 Choose Location
1. **Firestore location**: Choose closest to you
   - US: `us-central1`
   - Europe: `europe-west1`
   - Asia: `asia-southeast1`
2. Click **"Enable"**
3. Wait 30-60 seconds for database to be created
4. You'll see an empty database screen (this is correct!)

✅ **Firebase setup complete!** Leave this browser tab open.

---

## Step 3: Configure Your App (2 minutes)

### 3.1 Open the Project
1. Open **Visual Studio Code** (or your code editor)
2. Open the folder: `/Users/asupriya/project/expense-tracker`

### 3.2 Find the Config File
1. In the file explorer (left side), find: **`firebaseConfig.ts`**
2. Click to open it

### 3.3 Replace Configuration
You'll see this:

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

**Replace it with the config you copied from Firebase** in Step 1.4

After replacing, it should look like:

```typescript
const firebaseConfig = {
  apiKey: "AIzaSyAbc123...",  // ← Your actual values
  authDomain: "spendtrack-app-xyz.firebaseapp.com",
  projectId: "spendtrack-app-xyz",
  storageBucket: "spendtrack-app-xyz.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

3. **Save the file**: Press `Cmd+S` (Mac) or `Ctrl+S` (Windows)

✅ **App configured!**

---

## Step 4: Install & Run (3 minutes)

### 4.1 Open Terminal
1. In VS Code, go to: **Terminal → New Terminal**
   - Or press: `` Ctrl+` ``
2. You'll see a terminal panel at the bottom

### 4.2 Install Dependencies
1. Type: `npm install`
2. Press **Enter**
3. Wait 1-2 minutes (you'll see lots of text)
4. When it finishes, you'll see the cursor again

### 4.3 Start the App
1. Type: `npx expo start`
2. Press **Enter**
3. Wait 30 seconds
4. You'll see:
   - A **QR code** in the terminal
   - Text saying "Metro waiting on..."
   - A browser window might open (Expo Developer Tools)

✅ **App is running!** Don't close this terminal.

---

## Step 5: Open on Your Phone (2 minutes)

### 5.1 Install Expo Go
**First time only:**
1. Open **App Store** (iPhone) or **Play Store** (Android)
2. Search: `Expo Go`
3. Install it (it's free)
4. Open the app

### 5.2 Scan QR Code
**iPhone:**
1. Open the regular **Camera** app
2. Point it at the QR code in your terminal
3. A notification will pop up
4. Tap the notification

**Android:**
1. Open **Expo Go** app
2. Tap **"Scan QR Code"**
3. Point camera at the QR code in your terminal

### 5.3 Wait for App to Load
1. First time will take 30-60 seconds
2. You'll see "Building JavaScript bundle"
3. Then the app opens!

✅ **SpendTrack is now running on your phone!**

---

## Step 6: Test Basic Features (3 minutes)

### 6.1 Check Home Screen
You should see:
- Blue header with "SpendTrack"
- Text: "No expenses yet"
- Blue **+** button in bottom-right corner

### 6.2 Add First Expense
1. Tap the **+** button
2. **Item Name**: Type `Coffee`
3. **Amount**: Type `5.50`
4. **Category**: Tap `Food` (should turn blue)
5. Tap **"Save Expense"** button
6. You'll see "Success" alert
7. Tap **"OK"**

### 6.3 Verify It Worked
Back on Home screen:
- You should see "Coffee" in the list
- Amount: "$5.50"
- Category: "Food"
- Total at top: "$5.50"

### 6.4 Check Firebase (Optional but Cool!)
1. Go back to **Firebase Console** in your browser
2. Click **"Firestore Database"** in left sidebar
3. You should see:
   - Collection: `expenses`
   - One document with your coffee data

🎉 **It's working! Your phone app is synced with Firebase!**

---

## 🎉 Success! You're All Set!

### What You've Accomplished:
✅ Created a Firebase project with Firestore database  
✅ Configured the SpendTrack app with your Firebase credentials  
✅ Installed all dependencies  
✅ Started the Expo development server  
✅ Opened the app on your phone using Expo Go  
✅ Added your first expense and verified it saved to Firebase  

### Next Steps:
- Try adding more expenses
- Edit an expense (tap on it)
- Delete an expense (tap it, then tap "Delete")
- See the total update automatically
- Read `TESTING_CHECKLIST.md` for complete feature testing

### If Something Went Wrong:
- Check `SETUP.md` for troubleshooting
- Make sure you're on the same WiFi (phone & computer)
- Verify Firebase config in `firebaseConfig.ts` is correct
- Try restarting: Stop terminal (Ctrl+C), run `npx expo start` again

---

## 🆘 Common First-Time Issues

### "Permission denied" error
- Firebase Console → Firestore Database → Rules tab
- Make sure it says: `allow read, write: if true;`
- If not, click "Edit rules", change it, click "Publish"

### Can't scan QR code
- Make sure phone and computer are on **same WiFi network**
- Or try: Stop server (Ctrl+C), run: `npx expo start --tunnel`

### App shows blank screen
- Check terminal for red error messages
- Shake your phone → tap "Reload"
- Check `firebaseConfig.ts` has real values (not "YOUR_API_KEY")

### QR code not showing in terminal
- Terminal might be too small
- Make terminal window bigger
- Or open browser window that popped up

---

## 📚 What to Read Next

1. **`QUICK_REFERENCE.txt`** - Handy one-page cheat sheet
2. **`TESTING_CHECKLIST.md`** - Test all features
3. **`README.md`** - Complete documentation
4. **`PROJECT_FILES.md`** - Understand the code structure

---

## 💪 You Did It!

You now have a **fully functional, real-time expense tracking app** running on your phone, backed by Google Firebase!

**This is a real full-stack application with:**
- React Native frontend
- Firebase backend
- Real-time database sync
- Complete CRUD operations
- Clean, modern UI

**Ready to demo or present!** 🚀

---

Need help? All documentation files are in your project folder.
Have fun tracking your expenses! 💰📱
