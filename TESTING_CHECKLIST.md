# ✅ Testing Checklist for SpendTrack

Use this checklist to ensure all features are working correctly before your demo/presentation.

## 🔧 Pre-Test Setup

- [ ] Firebase project created and configured
- [ ] Firestore database enabled in "test mode"
- [ ] `firebaseConfig.ts` updated with your Firebase credentials
- [ ] Dependencies installed (`npm install`)
- [ ] App starts without errors (`npx expo start`)
- [ ] Expo Go app installed on your phone
- [ ] Phone and computer on same WiFi network

## 📱 Feature Tests

### Test 1: App Launch
- [ ] Scan QR code with Expo Go
- [ ] App loads without crashes
- [ ] Home screen displays "SpendTrack" title
- [ ] Empty state shows "No expenses yet" message
- [ ] Blue "+" button visible in bottom-right corner
- [ ] Total shows "$0.00"

### Test 2: Create (Add Expense)
- [ ] Tap "+" button
- [ ] "Add Expense" screen opens
- [ ] Form has three fields: Item Name, Amount, Category
- [ ] Default category is "Food"
- [ ] Enter "Coffee" as name
- [ ] Enter "5.50" as amount
- [ ] Select "Food" category (should turn blue)
- [ ] Tap "Save Expense" button
- [ ] Success alert appears
- [ ] Tap "OK" on alert
- [ ] Returns to Home screen
- [ ] New expense appears in list
- [ ] Total updates to "$5.50"

### Test 3: Multiple Expenses
- [ ] Add "Bus Ticket" / "$2.50" / "Transport"
- [ ] Add "Netflix" / "$15.99" / "Entertainment"
- [ ] All three expenses visible on Home screen
- [ ] Total shows "$23.99" (5.50 + 2.50 + 15.99)
- [ ] Expenses shown in reverse chronological order (newest first)

### Test 4: Real-time Sync (Advanced)
*If you have a second device or web browser with Firestore open:*
- [ ] Open Firebase Console → Firestore Database
- [ ] Add expense in app
- [ ] Expense appears in Firestore console immediately
- [ ] Delete expense in Firestore console
- [ ] Expense disappears from app immediately

### Test 5: Read (View All Expenses)
- [ ] Home screen shows all expenses
- [ ] Each expense shows: Name, Category, Amount
- [ ] Amount formatted with $ and 2 decimals
- [ ] Total calculated correctly
- [ ] List is scrollable if many expenses

### Test 6: Update (Edit Expense)
- [ ] Tap on "Coffee" expense
- [ ] "Edit Expense" screen opens
- [ ] Form pre-filled with Coffee / 5.50 / Food
- [ ] Change name to "Starbucks Coffee"
- [ ] Change amount to "6.75"
- [ ] Change category to "Shopping"
- [ ] Tap "Update Expense"
- [ ] Success alert appears
- [ ] Return to Home screen
- [ ] Expense updated with new values
- [ ] Total recalculated to "$25.24"

### Test 7: Delete (Remove Expense)
- [ ] Tap "Bus Ticket" expense
- [ ] Edit screen opens
- [ ] Red "Delete Expense" button visible at bottom
- [ ] Tap "Delete Expense"
- [ ] Confirmation dialog appears
- [ ] Tap "Delete" (red button)
- [ ] Success alert appears
- [ ] Return to Home screen
- [ ] "Bus Ticket" removed from list
- [ ] Total updated to "$22.74" (25.24 - 2.50)

### Test 8: Form Validation
**Test empty name:**
- [ ] Tap "+" to add expense
- [ ] Leave name empty
- [ ] Enter amount "10.00"
- [ ] Tap "Save Expense"
- [ ] Error alert: "Please enter an item name"

**Test invalid amount:**
- [ ] Enter name "Test"
- [ ] Leave amount empty or enter "0"
- [ ] Tap "Save Expense"
- [ ] Error alert: "Please enter a valid amount"

**Test negative amount:**
- [ ] Enter amount "-5.00"
- [ ] Try to save
- [ ] Should show error (invalid amount)

### Test 9: Category Selection
- [ ] Open Add Expense screen
- [ ] Verify all 7 categories visible: Food, Transport, Utilities, Entertainment, Shopping, Health, Other
- [ ] Tap each category
- [ ] Selected category turns blue with white text
- [ ] Only one category selected at a time
- [ ] Selected category is used when saving

### Test 10: Navigation
- [ ] From Home, tap "+"
- [ ] Top-left back arrow visible
- [ ] Tap back arrow
- [ ] Returns to Home screen
- [ ] From Home, tap any expense
- [ ] Edit screen opens
- [ ] Tap back arrow
- [ ] Returns to Home screen

### Test 11: UI/UX
- [ ] All text is readable (good contrast)
- [ ] Buttons respond to taps with visual feedback
- [ ] Forms are easy to fill out
- [ ] Keyboard appears for text/number inputs
- [ ] Keyboard dismisses appropriately
- [ ] No overlapping elements
- [ ] Consistent blue theme (#007AFF)
- [ ] Smooth animations and transitions

### Test 12: Edge Cases
**Many expenses:**
- [ ] Add 10+ expenses
- [ ] List is scrollable
- [ ] Performance is good
- [ ] Total calculates correctly

**Large amounts:**
- [ ] Add expense with amount "9999.99"
- [ ] Displays correctly
- [ ] Total includes it correctly

**Long names:**
- [ ] Add expense with long name (50+ characters)
- [ ] Text doesn't overflow or break layout

**Decimal amounts:**
- [ ] Test "5.5" (one decimal)
- [ ] Test "5" (no decimals)
- [ ] All display as "5.50" or "5.00" (proper formatting)

## 🐛 Common Issues

If something doesn't work:

1. **Check Firebase Console:**
   - [ ] Firestore rules allow read/write
   - [ ] Expenses collection visible

2. **Check Terminal:**
   - [ ] No red error messages
   - [ ] Expo server running

3. **Restart:**
   - [ ] Stop Expo (Ctrl+C)
   - [ ] Run `npx expo start` again
   - [ ] Shake phone → "Reload" in Expo Go

4. **Check Configuration:**
   - [ ] `firebaseConfig.ts` has real values (not placeholders)

## 📊 Demo Readiness Score

Count your checkmarks:
- **50+** ✅ : Perfect! Ready to demo
- **40-49** ✅ : Good, minor issues to fix
- **Below 40** ✅ : Review setup and troubleshoot

## 🎬 Demo Script

For a smooth 5-minute demo:

1. **Intro** (30 sec)
   - "This is SpendTrack, a real-time expense tracker"
   - Show empty state

2. **Add Expenses** (1 min)
   - Add 3-4 different expenses
   - Different categories
   - Show total updating

3. **Edit** (30 sec)
   - Tap an expense
   - Modify it
   - Show update

4. **Delete** (30 sec)
   - Delete an expense
   - Confirm it's removed

5. **Highlight Features** (1 min)
   - Real-time sync
   - Clean UI
   - Category system
   - Total calculation

6. **Tech Stack** (1 min)
   - React Native + Expo
   - TypeScript
   - Firebase Firestore
   - No backend server needed

7. **Q&A** (1 min)
   - Ready for questions

---

**Good luck with your demo! 🚀**
