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

## 1. Splash Screen

Verify on **two devices**: one running Android 11 or below, one running Android 12+.

### 1a. Cold launch — light mode
- [ ] Enable light mode in system settings (or confirm it is already active)
- [ ] Force-stop the app (App info → Force stop) to guarantee a cold launch
- [ ] Open Splitix from the launcher
- [ ] Amber (#f59e0b) background fills the full screen immediately — **no white flash**
- [ ] Splitix icon appears centered in the screen
- [ ] Splash transitions smoothly to the sign-in screen with no visual glitch

### 1b. Cold launch — dark mode (Android 12+ device only)
- [ ] Enable dark mode in system settings
- [ ] Force-stop the app
- [ ] Open Splitix from the launcher
- [ ] Amber (#f59e0b) background still fills the screen — **no white or black flash**
- [ ] Splitix icon appears centered
- [ ] Smooth transition to sign-in screen

### 1c. Warm launch
- [ ] Background the app (press Home), then re-open it from recents
- [ ] No splash screen re-appears — app resumes directly to the previous screen

---

## 2. Authentication

### 2a. Sign Up (new account)
- [ ] Tap "Need an account? Sign up"
- [ ] Enter full name, email, password (≥8 chars), select a currency
- [ ] Tap "Create account"
- [ ] App navigates to Home tab — balance shows $0.00
- [ ] Biometric prompt appears ("Use Fingerprint next time?") if device has biometrics enrolled

### 2b. Sign In
- [ ] Sign out (Profile → Log out)
- [ ] Sign in with email + password
- [ ] App navigates to Home tab

### 2c. Biometric Sign In
- [ ] Sign out; tap "Sign in with Fingerprint / Face Unlock"
- [ ] OS biometric prompt appears
- [ ] Successful auth signs the user in without entering password

### 2d. Sign Out
- [ ] Profile → Log out
- [ ] App returns to sign-in screen
- [ ] Re-opening the app shows sign-in (not the previous session)

---

## 3. Core Expense Flow

### 3a. Create a group
- [ ] Groups tab → "+" or "New group"
- [ ] Enter group name and currency, submit
- [ ] Group appears in the list

### 3b. Add an expense
- [ ] Open group → "Add expense"
- [ ] Enter description, amount, select payer and split
- [ ] Save — expense appears in group detail
- [ ] Home tab balance updates

### 3c. Settle up
- [ ] Groups tab → open group → "Settle up"
- [ ] Select a balance, enter amount, confirm
- [ ] Payment appears in history; balance updates to $0.00

---

## 4. Camera / QR Group Invite

### 4a. Permission prompt
- [ ] Groups tab → Scan QR (or equivalent entry point)
- [ ] Android permission dialog: "Allow Splitix to use your camera?" appears
- [ ] Tap "Allow" — camera viewfinder opens

### 4b. Valid QR scan
- [ ] Point camera at a Splitix group QR code
- [ ] Haptic feedback fires; app navigates to group join confirmation
- [ ] Tap "Join" — user is added to the group

### 4c. Invalid QR scan
- [ ] Point camera at a non-Splitix QR code
- [ ] Toast message: "That QR code isn't a Splitix invite. Try another one."
- [ ] No crash; camera remains active

### 4d. Denied permission path
- [ ] Deny the permission when prompted
- [ ] Screen shows "Camera access needed" with "Open settings" button
- [ ] Tapping "Open settings" navigates to Android app settings

---

## 5. Push Notifications

> **Pre-requisite — google-services.json**
> The file `artifacts/splitwise-mobile/google-services.json` ships as a placeholder.
> Before building, replace it with the **real** file from Firebase:
> 1. Go to [Firebase Console](https://console.firebase.google.com) → your project → Project Settings → Your apps.
> 2. Select the Android app with package `com.splitix.app` (create it if needed).
> 3. Download `google-services.json` and copy it to `artifacts/splitwise-mobile/google-services.json`.
> 4. **Do not commit** the real file — it contains your project's API key.
> 5. Rebuild the APK/AAB with EAS: `eas build --platform android --profile preview`.
>
> The `app.json` field `android.googleServicesFile` already points to this file so EAS
> prebuild picks it up automatically. Without a real file, the build will succeed but
> FCM token issuance will fail and the Notifications screen will show `token-error`.

### 5a. Permission prompt
- [ ] After sign-in, Android 13+ shows notification permission dialog automatically
- [ ] Tap "Allow"
- [ ] Notifications screen (bell icon) → status shows "Push notifications enabled" in green

### 5b. Receive a test notification
- [ ] Sign in as **User A** on the physical device (note User A's ID from Profile)
- [ ] Sign in as **User B** in a browser on the web app (`/`)
- [ ] As User B, add an expense that includes User A
- [ ] Notification appears in User A's Android notification shade within a few seconds
- [ ] Notifications screen shows the new notification in the list

### 5c. Tapping notification deep-links correctly
- [ ] With the app **foregrounded**, tap the notification banner
- [ ] App navigates directly to the expense or group screen
- [ ] Tapping the notification from the shade while the app is **backgrounded** also deep-links correctly

### 5d. Cold-launch deep link
- [ ] Fully close the app (swipe away from recents)
- [ ] Tap the notification from the shade
- [ ] App opens directly to the correct screen (not the home tab)

### 5e. Admin test notification
- [ ] Sign in to the web app as a superadmin → Admin panel → Notifications
- [ ] Send a direct notification to User A's UUID
- [ ] Notification appears on User A's device within seconds

---

## 6. No-Network Handling

### 6a. Offline banner appears
- [ ] While in the app, enable airplane mode
- [ ] Red "No internet connection" banner slides down from the top (within ~10s)
- [ ] App does NOT crash

### 6b. Screens remain usable offline
- [ ] Navigate through tabs — cached data is still visible
- [ ] Any action that requires network (add expense, settle up) shows an error, not a crash

### 6c. Banner dismisses on reconnect
- [ ] Disable airplane mode
- [ ] Banner slides back up within ~10s
- [ ] Data refreshes automatically (TanStack Query re-fetches)

---

## 7. Additional Checks

- [ ] Dark mode: switch system theme → app follows correctly
- [ ] Portrait lock: rotating to landscape does NOT rotate the app (orientation: "portrait")
- [ ] Keyboard: on sign-in screen, opening the keyboard does NOT cover the form fields (Android height avoidance)
- [ ] Back button (Android hardware back): navigates back correctly from all screens, no crash on root tab

---

## Result

| Flow | Pass / Fail | Notes |
|------|-------------|-------|
| Splash — light mode (Android 11) | | |
| Splash — light mode (Android 12+) | | |
| Splash — dark mode (Android 12+) | | |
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
| Push notification permission (auto on sign-in) | | |
| Receive notification (expense added by another user) | | |
| Notification tap deep-link (foregrounded) | | |
| Notification tap deep-link (backgrounded) | | |
| Cold-launch deep link | | |
| Admin test notification | | |
| Offline banner | | |
| Reconnect recovery | | |

**Tested by:** ______________________  
**Date:** ______________________  
**Android version / device:** ______________________  
**APK build ID:** ______________________
