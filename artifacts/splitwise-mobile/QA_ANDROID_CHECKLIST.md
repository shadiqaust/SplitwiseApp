# Android End-to-End QA Checklist

Pre-submission device verification for the Splitix Android APK.

**Build command:** `eas build --platform android --profile preview`
**Target:** Physical Android device (API 30+, not an emulator)

---

## Setup

- [ ] APK downloaded from EAS build link and installed via sideload
- [ ] Device has a valid SIM or Wi-Fi (for API connectivity)
- [ ] Android version noted: ______________________
- [ ] Device model noted: ______________________

---

## 1. Authentication

### 1a. Sign Up (new account)
- [ ] Tap "Need an account? Sign up"
- [ ] Enter full name, email, password (≥8 chars), select a currency
- [ ] Tap "Create account"
- [ ] App navigates to Home tab — balance shows $0.00
- [ ] Biometric prompt appears ("Use Fingerprint next time?") if device has biometrics enrolled

### 1b. Sign In
- [ ] Sign out (Profile → Log out)
- [ ] Sign in with email + password
- [ ] App navigates to Home tab

### 1c. Biometric Sign In
- [ ] Sign out; tap "Sign in with Fingerprint / Face Unlock"
- [ ] OS biometric prompt appears
- [ ] Successful auth signs the user in without entering password

### 1d. Sign Out
- [ ] Profile → Log out
- [ ] App returns to sign-in screen
- [ ] Re-opening the app shows sign-in (not the previous session)

---

## 2. Core Expense Flow

### 2a. Create a group
- [ ] Groups tab → "+" or "New group"
- [ ] Enter group name and currency, submit
- [ ] Group appears in the list

### 2b. Add an expense
- [ ] Open group → "Add expense"
- [ ] Enter description, amount, select payer and split
- [ ] Save — expense appears in group detail
- [ ] Home tab balance updates

### 2c. Settle up
- [ ] Groups tab → open group → "Settle up"
- [ ] Select a balance, enter amount, confirm
- [ ] Payment appears in history; balance updates to $0.00

---

## 3. Camera / QR Group Invite

### 3a. Permission prompt
- [ ] Groups tab → Scan QR (or equivalent entry point)
- [ ] Android permission dialog: "Allow Splitix to use your camera?" appears
- [ ] Tap "Allow" — camera viewfinder opens

### 3b. Valid QR scan
- [ ] Point camera at a Splitix group QR code
- [ ] Haptic feedback fires; app navigates to group join confirmation
- [ ] Tap "Join" — user is added to the group

### 3c. Invalid QR scan
- [ ] Point camera at a non-Splitix QR code
- [ ] Toast message: "That QR code isn't a Splitix invite. Try another one."
- [ ] No crash; camera remains active

### 3d. Denied permission path
- [ ] Deny the permission when prompted
- [ ] Screen shows "Camera access needed" with "Open settings" button
- [ ] Tapping "Open settings" navigates to Android app settings

---

## 4. Push Notifications

### 4a. Permission prompt
- [ ] After sign-in, Android 13+ shows notification permission dialog
- [ ] Tap "Allow"
- [ ] Notifications screen (bell icon) → status shows "ok" with a token

### 4b. Receive a test notification
- [ ] Have another user (or use backend admin) trigger an expense or payment notification
- [ ] Notification appears in the Android notification shade
- [ ] Tapping the notification opens the correct expense/group screen (deep link)

### 4c. Cold-launch deep link
- [ ] Fully close the app (swipe away from recents)
- [ ] Tap the notification from the shade
- [ ] App opens directly to the correct screen

---

## 5. No-Network Handling

### 5a. Offline banner appears
- [ ] While in the app, enable airplane mode
- [ ] Red "No internet connection" banner slides down from the top (within ~10s)
- [ ] App does NOT crash

### 5b. Screens remain usable offline
- [ ] Navigate through tabs — cached data is still visible
- [ ] Any action that requires network (add expense, settle up) shows an error, not a crash

### 5c. Banner dismisses on reconnect
- [ ] Disable airplane mode
- [ ] Banner slides back up within ~10s
- [ ] Data refreshes automatically (TanStack Query re-fetches)

---

## 6. Additional Checks

- [ ] Dark mode: switch system theme → app follows correctly
- [ ] Portrait lock: rotating to landscape does NOT rotate the app (orientation: "portrait")
- [ ] Keyboard: on sign-in screen, opening the keyboard does NOT cover the form fields (Android height avoidance)
- [ ] Back button (Android hardware back): navigates back correctly from all screens, no crash on root tab

---

## Result

| Flow | Pass / Fail | Notes |
|------|-------------|-------|
| Sign up | | |
| Sign in | | |
| Biometric sign-in | | |
| Sign out | | |
| Create group | | |
| Add expense | | |
| Settle up | | |
| Camera permission prompt | | |
| QR scan (valid) | | |
| QR scan (invalid) | | |
| Push notification permission | | |
| Receive notification | | |
| Cold-launch deep link | | |
| Offline banner | | |
| Reconnect recovery | | |

**Tested by:** ______________________  
**Date:** ______________________  
**Android version / device:** ______________________  
**APK build ID:** ______________________
